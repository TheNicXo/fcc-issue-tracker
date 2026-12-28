const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
    let createdId;

    test('Create an issue with every field: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/testproject')
            .send({
                issue_title: 'Bug 1',
                issue_text: 'Description 1',
                created_by: 'Boss',
                assigned_to: 'Dev',
                status_text: 'In QA'
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.issue_title, 'Bug 1');
                assert.equal(res.body.issue_text, 'Description 1');
                assert.equal(res.body.created_by, 'Boss');
                assert.equal(res.body.assigned_to, 'Dev');
                assert.equal(res.body.status_text, 'In QA');
                assert.property(res.body, '_id');
                assert.property(res.body, 'created_on');
                assert.property(res.body, 'updated_on');
                assert.isTrue(res.body.open);
                createdId = res.body._id;
                done();
            });
    });

    test('Create an issue with only required fields: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/testproject')
            .send({
                issue_title: 'Bug 2',
                issue_text: 'Description 2',
                created_by: 'Boss'
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.assigned_to, '');
                assert.equal(res.body.status_text, '');
                assert.isTrue(res.body.open);
                done();
            });
    });

    test('Create an issue with missing required fields: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/testproject')
            .send({ issue_title: 'Bug 3' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'required field(s) missing');
                done();
            });
    });

    test('View issues on a project: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/testproject')
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                assert.isAtLeast(res.body.length, 2);
                done();
            });
    });

    test('View issues on a project with one filter: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/testproject')
            .query({ created_by: 'Boss' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                res.body.forEach((issue) => assert.equal(issue.created_by, 'Boss'));
                done();
            });
    });

    test('View issues on a project with multiple filters: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/testproject')
            .query({ created_by: 'Boss', assigned_to: 'Dev' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                res.body.forEach((issue) => {
                    assert.equal(issue.created_by, 'Boss');
                    assert.equal(issue.assigned_to, 'Dev');
                });
                done();
            });
    });

    test('Update one field on an issue: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/testproject')
            .send({ _id: createdId, issue_title: 'Updated Title' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.result, 'successfully updated');
                assert.equal(res.body._id, createdId);
                done();
            });
    });

    test('Update multiple fields on an issue: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/testproject')
            .send({ _id: createdId, issue_text: 'Updated Text', status_text: 'Done' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.result, 'successfully updated');
                assert.equal(res.body._id, createdId);
                done();
            });
    });

    test('Update an issue with missing _id: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/testproject')
            .send({ issue_title: 'No ID' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'missing _id');
                done();
            });
    });

    test('Update an issue with no fields to update: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/testproject')
            .send({ _id: createdId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'no update field(s) sent');
                assert.equal(res.body._id, createdId);
                done();
            });
    });

    test('Update an issue with an invalid _id: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/testproject')
            .send({ _id: 'invalidid123', issue_title: 'Test' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'could not update');
                assert.equal(res.body._id, 'invalidid123');
                done();
            });
    });

    test('Delete an issue: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .delete('/api/issues/testproject')
            .send({ _id: createdId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.result, 'successfully deleted');
                assert.equal(res.body._id, createdId);
                done();
            });
    });

    test('Delete an issue with an invalid _id: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .delete('/api/issues/testproject')
            .send({ _id: 'invalidid123' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'could not delete');
                assert.equal(res.body._id, 'invalidid123');
                done();
            });
    });

    test('Delete an issue with missing _id: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .delete('/api/issues/testproject')
            .send({})
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'missing _id');
                done();
            });
    });
});
