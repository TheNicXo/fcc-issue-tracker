'use strict';

const crypto = require('crypto');

const issuesByProject = {};

module.exports = function (app) {
  app.route('/api/issues/:project')
    .get(function (req, res) {
      const project = req.params.project;
      let issues = issuesByProject[project] || [];

      Object.keys(req.query).forEach((key) => {
        issues = issues.filter((issue) => {
          if (key === 'open') {
            return String(issue.open) === String(req.query.open);
          }
          return String(issue[key]) === String(req.query[key]);
        });
      });

      res.json(issues);
    })

    .post(function (req, res) {
      const project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      const now = new Date().toISOString();
      const newIssue = {
        _id: crypto.randomBytes(12).toString('hex'),
        issue_title,
        issue_text,
        created_on: now,
        updated_on: now,
        created_by,
        assigned_to: assigned_to || '',
        open: true,
        status_text: status_text || ''
      };

      if (!issuesByProject[project]) issuesByProject[project] = [];
      issuesByProject[project].push(newIssue);

      res.json(newIssue);
    })

    .put(function (req, res) {
      const project = req.params.project;
      const { _id, ...updates } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const validUpdates = {};
      Object.keys(updates).forEach((key) => {
        if (updates[key] !== '' && updates[key] !== undefined) {
          validUpdates[key] = key === 'open' ? updates[key] !== 'false' && updates[key] !== false : updates[key];
        }
      });

      if (Object.keys(validUpdates).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      const issues = issuesByProject[project] || [];
      const issue = issues.find((i) => i._id === _id);

      if (!issue) {
        return res.json({ error: 'could not update', _id });
      }

      Object.assign(issue, validUpdates, { updated_on: new Date().toISOString() });
      res.json({ result: 'successfully updated', _id });
    })

    .delete(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const issues = issuesByProject[project] || [];
      const index = issues.findIndex((i) => i._id === _id);

      if (index === -1) {
        return res.json({ error: 'could not delete', _id });
      }

      issues.splice(index, 1);
      res.json({ result: 'successfully deleted', _id });
    });
};
