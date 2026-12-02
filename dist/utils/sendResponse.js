function sendResponse(res, payload) {
    const { statusCode, success, message, data, errors } = payload;
    const body = {
        success,
        message,
    };
    if (success) {
        body.data = data ?? null;
    }
    else if (errors !== undefined) {
        body.errors = errors;
    }
    res.status(statusCode).json(body);
}
export default sendResponse;
//# sourceMappingURL=sendResponse.js.map