export const splitProjectDescription = (description = '') => {
  const text = typeof description === 'string' ? description.trim() : '';
  if (!text) {
    return {
      summary: '',
      preferredLocation: '',
      requiredSkills: []
    };
  }

  const preferredMatch = text.match(/Preferred location:\s*([^\.]+)\./i);
  const skillsMatch = text.match(/Required skills:\s*(.+?)\.?$/i);

  const summary = text
    .replace(/\s*Preferred location:\s*[^\.]+\./i, '')
    .replace(/\s*Required skills:\s*.+?\.?$/i, '')
    .trim();

  const preferredLocation = preferredMatch ? preferredMatch[1].trim() : '';
  const requiredSkills = skillsMatch
    ? skillsMatch[1].split(',').map((skill) => skill.trim()).filter(Boolean)
    : [];

  return {
    summary,
    preferredLocation,
    requiredSkills
  };
};
