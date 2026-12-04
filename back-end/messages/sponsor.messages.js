module.exports = {
    success: {
        s0: {
            http: 201,
            code: "SponsorCreated",
            type: "success"
        },
        s1: {
            http: 200,
            code: "SponsorUpdated",
            type: "success"
        },
        s2: {
            http: 200,
            code: "SponsorFound",
            type: "success"
        },
        s3: {
            http: 200,
            code: "SponsorDeleted",
            type: "success"
        }
    },
    error: {
        e0: {
            http: 404,
            code: "SponsorNotFound",
            type: "error"
        },
        e1: {
            http: 409,
            code: "SponsorEmailDuplicate",
            type: "error"
        },
        e2: {
            http: 400,
            code: "InvalidData",
            type: "error"
        },
        e3: {
            http: 404,
            code: "AnimalNotFound",
            type: "error"
        },
        e4: {
            http: 500,
            code: "ServerError",
            type: "error"
        }
    }
}
