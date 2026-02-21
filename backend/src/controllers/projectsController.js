const mongoose = require('mongoose');
const Project = require('../models/Project');
const { parseCoordinates, getPointFromBodyOrUser, haversineDistanceKm } = require('../utils/geoHelpers');
const {
	toTrimmedString,
	escapeRegex,
	sanitizeSearchQuery,
	normalizeSkillsInput
} = require('../utils/sanitize');

const MAX_SEARCH_LENGTH = 100;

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

		const projectPoint = getPointFromBodyOrUser(location, req.user?.location);
		if (!projectPoint) {
			return res.status(400).json({ error: 'Valid location is required (lng/lat)' });
		}

		const project = await Project.create({
			title: normalizedTitle,
			description: normalizedDescription,
			skills: normalizedSkills,
			budget: budgetNumber,
			deadline: deadlineDate,
			location: projectPoint,
			clientId: req.user._id,
			status: 'open'
		});

		return res.status(201).json({ project });
	} catch (error) {
		return res.status(400).json({ error: error.message });
	}
};

exports.getMyProjects = async (req, res) => {
	try {
		const projects = await Project.find({ clientId: req.user._id })
			.sort({ createdAt: -1 })
			.lean();

		const normalizedProjects = projects.map((project) => ({
			...project,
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
				...project,
				distanceKm: Number((project.distanceMeters / 1000).toFixed(2))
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

		const escapedQuery = q ? escapeRegex(q) : null;
		const skillRegex = escapedQuery ? new RegExp(escapedQuery, 'i') : null;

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
						spherical: true,
						query: skillRegex
							? {
									$or: [
										{ title: skillRegex },
										{ description: skillRegex },
										{ skills: { $elemMatch: { $regex: skillRegex } } }
									]
								}
							: {}
					}
				},
				{ $sort: { distanceMeters: 1 } }
			]);

			return res.json({
				projects: projects.map((project) => ({
					...project,
					distanceKm: Number((project.distanceMeters / 1000).toFixed(2))
				}))
			});
		}

		const filter = skillRegex
			? {
					$or: [
						{ title: skillRegex },
						{ description: skillRegex },
						{ skills: { $elemMatch: { $regex: skillRegex } } }
					]
				}
			: {};

		const projects = await Project.find(filter).sort({ createdAt: -1 }).lean();
		return res.json({ projects });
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

		const project = await Project.findById(id).populate('clientId', 'name location').lean();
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
			project: {
				...project,
				distanceKm
			}
		});
	} catch (error) {
		return res.status(500).json({ error: error.message });
	}
};
