const mongoose = require('mongoose');
const Project = require('../models/Project');
const Proposal = require('../models/Proposal');
const User = require('../models/User');
const { parseCoordinates, normalizeLocationDetails, haversineDistanceKm } = require('../utils/geoHelpers');
const {
	toTrimmedString,
	sanitizeSearchQuery,
	normalizeSkillsInput
} = require('../utils/sanitize');

const MAX_SEARCH_LENGTH = 100;

const withProjectAlias = (project) => ({
	...project,
	projectId: String(project?._id || project?.projectId || '')
});

const buildProjectResponse = (project, distanceKm = null) => {
	const normalizedLocation = normalizeLocationDetails(project?.location, project?.location) || {
		city: '',
		state: '',
		country: '',
		latitude: 0,
		longitude: 0,
		type: 'Point',
		coordinates: [0, 0]
	};

	return {
		...withProjectAlias(project),
		location: normalizedLocation,
		distanceKm
	};
};

const calculateDistanceKm = (viewerCoords, projectLocation) => {
	if (!viewerCoords || !projectLocation?.coordinates || projectLocation.coordinates.length !== 2) {
		return null;
	}

	return Number(haversineDistanceKm(viewerCoords, projectLocation.coordinates).toFixed(2));
};

const withProposalAlias = (proposal) => ({
	...proposal,
	proposalId: String(proposal?._id || proposal?.proposalId || '')
});

exports.createProject = async (req, res) => {
	try {
		const {
			title,
			description,
			skills,
			budget,
			deadline,
			location
		} = req.body;

		const normalizedTitle = toTrimmedString(title);
		const normalizedDescription = toTrimmedString(description);
		const normalizedSkills = normalizeSkillsInput(skills);
		const budgetNumber = Number(budget);
		const deadlineDate = new Date(deadline);

		if (!normalizedTitle || !normalizedDescription || !Number.isFinite(budgetNumber) || Number.isNaN(deadlineDate.getTime())) {
			return res.status(400).json({ error: 'title, description, budget and deadline are required' });
		}

		const projectLocation = normalizeLocationDetails(location, req.user?.location);
		if (!projectLocation) {
			return res.status(400).json({ error: 'Valid location is required (lng/lat)' });
		}

		const project = await Project.create({
			title: normalizedTitle,
			description: normalizedDescription,
			skills: normalizedSkills,
			budget: budgetNumber,
			deadline: deadlineDate,
			location: projectLocation,
			clientId: req.user._id,
			status: 'open'
		});

		return res.status(201).json({ project: buildProjectResponse(project.toObject()) });
	} catch (error) {
		return res.status(400).json({ error: error.message });
	}
};

exports.getMyProjects = async (req, res) => {
	try {
		const projects = await Project.find({ clientId: req.user._id })
			.populate('clientId', 'name verified role')
			.populate('assignedTalentId', 'name verified role portfolio')
			.sort({ createdAt: -1 })
			.lean();

		const normalizedProjects = projects.map((project) => ({
			...project,
			projectId: String(project._id),
			location: normalizeLocationDetails(project.location, project.location) || project.location,
			status: project.status || 'open'
		}));

		return res.json({ projects: normalizedProjects });
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.getNearbyProjects = async (req, res) => {
	try {
		const location = parseCoordinates(req.query);
		if (!location) {
			return res.status(400).json({ error: 'Valid query params lat and lng are required' });
		}

		const projects = await Project.aggregate([
			{
				$geoNear: {
					near: { type: 'Point', coordinates: location },
					distanceField: 'distanceMeters',
					maxDistance: 10000,
					spherical: true
				}
			},
			{ $sort: { distanceMeters: 1 } }
		]);

		return res.json({
			projects: projects.map((project) => ({
				...buildProjectResponse(project, Number((project.distanceMeters / 1000).toFixed(2)))
			}))
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.searchProjects = async (req, res) => {
	try {
		const q = sanitizeSearchQuery(req.query.q, MAX_SEARCH_LENGTH);
		const locationType = String(req.query.location || '').trim();
		const normalizedQuery = q ? q.toLowerCase() : '';

		const matchesQuery = (project) => {
			if (!normalizedQuery) {
				return true;
			}

			const title = String(project.title || '').toLowerCase();
			const description = String(project.description || '').toLowerCase();
			const skills = Array.isArray(project.skills)
				? project.skills.map((skill) => String(skill || '').toLowerCase())
				: [];

			return (
				title.includes(normalizedQuery) ||
				description.includes(normalizedQuery) ||
				skills.some((skill) => skill.includes(normalizedQuery))
			);
		};

		if (locationType === 'nearby') {
			const location = parseCoordinates(req.query);
			if (!location) {
				return res.status(400).json({ error: 'lat and lng are required when location=nearby' });
			}

			const projects = await Project.aggregate([
				{
					$geoNear: {
						near: { type: 'Point', coordinates: location },
						distanceField: 'distanceMeters',
						maxDistance: 10000,
						spherical: true
					}
				},
				{ $sort: { distanceMeters: 1 } }
			]);

			const filteredProjects = projects.filter(matchesQuery);

			return res.json({
				projects: filteredProjects.map((project) => ({
					...buildProjectResponse(project, Number((project.distanceMeters / 1000).toFixed(2)))
				}))
			});
		}

		const projects = await Project.find({}).sort({ createdAt: -1 }).lean();
		return res.json({
			projects: projects
				.filter(matchesQuery)
				.map((project) => {
					const viewerCoords = parseCoordinates(req.query);
					return buildProjectResponse(project, calculateDistanceKm(viewerCoords, project.location));
				})
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.getProjectById = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: 'Invalid project id' });
		}

		const project = await Project.findById(id)
			.populate('clientId', 'name location verified role')
			.populate('assignedTalentId', 'name location verified role portfolio')
			.lean();
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		const viewerCoords = parseCoordinates(req.query);
		let distanceKm = null;
		if (viewerCoords && project.location?.coordinates?.length === 2) {
			distanceKm = Number(
				haversineDistanceKm(viewerCoords, project.location.coordinates).toFixed(2)
			);
		}

		return res.json({
			project: buildProjectResponse(project, distanceKm)
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.submitProposal = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: 'Invalid project id' });
		}

		const project = await Project.findById(id);
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		if (String(project.clientId) === String(req.user._id)) {
			return res.status(400).json({ error: 'Project owner cannot submit proposal' });
		}

		if (project.status !== 'open') {
			return res.status(400).json({ error: 'Project is not open for proposals' });
		}

		const pitch = toTrimmedString(req.body.pitch);
		const rate = Number(req.body.rate);
		if (!pitch || !Number.isFinite(rate) || rate < 0) {
			return res.status(400).json({ error: 'Valid pitch and rate are required' });
		}

		const uploadedPortfolio = Array.isArray(req.uploadedFileUrls) ? req.uploadedFileUrls : [];
		const bodyPortfolio = Array.isArray(req.body.portfolio)
			? req.body.portfolio
			: (typeof req.body.portfolio === 'string' ? [req.body.portfolio] : []);
		const portfolio = [...uploadedPortfolio, ...bodyPortfolio.filter((item) => typeof item === 'string' && item.trim())];

		const proposal = await Proposal.create({
			projectId: project._id,
			talentId: req.user._id,
			pitch,
			rate,
			portfolio,
			status: 'submitted'
		});

		project.proposals = [...(project.proposals || []), proposal._id];
		await project.save();

		let distanceKm = null;
		if (req.user?.location?.coordinates?.length === 2 && project?.location?.coordinates?.length === 2) {
			distanceKm = Number(
				haversineDistanceKm(req.user.location.coordinates, project.location.coordinates).toFixed(2)
			);
		}

		return res.status(201).json({
			proposal: withProposalAlias(proposal.toObject()),
			match: {
				distanceKm,
				geoAware: distanceKm !== null
			}
		});
	} catch (error) {
		if (error.code === 11000) {
			return res.status(409).json({ error: 'You have already submitted a proposal for this project' });
		}
		return res.status(400).json({ error: error.message });
	}
};

exports.submitQuickProposal = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: 'Invalid project id' });
		}

		const project = await Project.findById(id);
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		if (project.status !== 'open') {
			return res.status(400).json({ error: 'Project is not open for proposals' });
		}

		const username = (req.user?.name || 'user').trim().replace(/\s+/g, '_').toLowerCase();
		const pitch = `I, @${username}, am willing to take on this project.`;

		const proposal = await Proposal.create({
			projectId: project._id,
			talentId: req.user._id,
			pitch,
			rate: 0,
			portfolio: [],
			status: 'submitted'
		});

		project.proposals = [...(project.proposals || []), proposal._id];
		await project.save();

		await User.findByIdAndUpdate(req.user._id, {
			$addToSet: { proposals: proposal._id }
		});

		return res.status(201).json({
			message: 'Quick proposal submitted',
			proposal: withProposalAlias(proposal.toObject())
		});
	} catch (error) {
		if (error.code === 11000) {
			return res.status(409).json({ error: 'You have already submitted a proposal for this project' });
		}
		return res.status(400).json({ error: error.message });
	}
};

exports.getProjectProposals = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: 'Invalid project id' });
		}

		const project = await Project.findById(id)
			.populate('clientId', 'name verified role')
			.populate('assignedTalentId', 'name verified role portfolio');
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		const isOwner = String(project.clientId?._id || project.clientId) === String(req.user._id);
		if (!isOwner && req.user.role !== 'admin') {
			return res.status(403).json({ error: 'Only project owners can view proposals' });
		}

		const proposals = await Proposal.find({ projectId: id })
			.populate('talentId', 'name email role verified portfolio location')
			.sort({ createdAt: -1 })
			.lean();

		const normalized = proposals
			.map((proposal) => {
				let distanceKm = null;
				if (proposal.talentId?.location?.coordinates?.length === 2 && project.location?.coordinates?.length === 2) {
					distanceKm = Number(
						haversineDistanceKm(proposal.talentId.location.coordinates, project.location.coordinates).toFixed(2)
					);
				}
				return {
					...withProposalAlias(proposal),
					distanceKm
				};
			})
			.sort((a, b) => {
				if ((a.rate ?? Infinity) !== (b.rate ?? Infinity)) {
					return (a.rate ?? Infinity) - (b.rate ?? Infinity);
				}
				return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
			});

		return res.json({
			project: withProjectAlias(project.toObject()),
			proposals: normalized
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.assignTalent = async (req, res) => {
	try {
		const { id, talentId } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(talentId)) {
			return res.status(400).json({ error: 'Invalid project or talent id' });
		}

		const project = await Project.findById(id);
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		const isOwner = String(project.clientId) === String(req.user._id);
		if (!isOwner && req.user.role !== 'admin') {
			return res.status(403).json({ error: 'Only project owners can assign talent' });
		}

		const proposal = await Proposal.findOne({ projectId: id, talentId });
		if (!proposal) {
			return res.status(404).json({ error: 'Proposal not found for selected talent' });
		}

		await Proposal.updateMany({ projectId: id }, { status: 'rejected' });
		proposal.status = 'assigned';
		await proposal.save();

		project.assignedTalentId = talentId;
		project.status = 'assigned';
		await project.save();

		const populatedProject = await Project.findById(id)
			.populate('clientId', 'name role verified')
			.populate('assignedTalentId', 'name role verified portfolio')
			.lean();

		return res.json({
			message: 'Talent assigned successfully',
			project: withProjectAlias(populatedProject)
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.acceptProject = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: 'Invalid project id' });
		}

		const project = await Project.findById(id);
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		project.status = 'accepted';
		await project.save();

		const populatedProject = await Project.findById(id)
			.populate('clientId', 'name role verified')
			.populate('assignedTalentId', 'name role verified portfolio')
			.lean();

		return res.json({
			message: 'Project accepted',
			project: withProjectAlias(populatedProject)
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.updateProposalStatus = async (req, res) => {
	try {
		const { id, proposalId } = req.params;
		const status = toTrimmedString(req.body.status);
		if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(proposalId)) {
			return res.status(400).json({ error: 'Invalid project id or proposal id' });
		}

		if (!['submitted', 'assigned', 'rejected'].includes(status)) {
			return res.status(400).json({ error: 'Invalid status value' });
		}

		const project = await Project.findById(id);
		if (!project) {
			return res.status(404).json({ error: 'Project not found' });
		}

		const isOwner = String(project.clientId) === String(req.user._id);
		if (!isOwner && req.user.role !== 'admin') {
			return res.status(403).json({ error: 'Only project owners or admin can update proposal status' });
		}

		const proposal = await Proposal.findOne({ _id: proposalId, projectId: id });
		if (!proposal) {
			return res.status(404).json({ error: 'Proposal not found' });
		}

		proposal.status = status;
		await proposal.save();

		if (status === 'assigned') {
			project.assignedTalentId = proposal.talentId;
			project.status = 'assigned';
			await project.save();
		}

		return res.json({
			message: 'Proposal status updated',
			proposal: withProposalAlias(proposal.toObject())
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};

exports.assignTalentOverride = async (req, res) => {
	if (req.user.role !== 'admin') {
		return res.status(403).json({ error: 'Only admin can override assignment' });
	}

	return exports.assignTalent(req, res);
};
