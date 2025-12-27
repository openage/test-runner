async function runManifest(manifest) {
    const res = {
        "status": 200,
        "statusText": "OK",
        "url": "https://api.openage.in/directory/beta/api/sessions/current",
        "method": "GET",
        "headers": {
            "server": "nginx/1.18.0 (Ubuntu)",
            "date": "Fri, 19 Dec 2025 15:32:14 GMT",
            "content-type": "application/json; charset=utf-8",
            "content-length": "842",
            "connection": "close",
            "x-powered-by": "Express",
            "access-control-allow-origin": "*",
            "last-modified": "2025-10-14T03:49:37.171Z",
            "x-context-id": "8cc2c093-700e-45ae-a56e-df6d8db01d09",
            "etag": "W/\"34a-12Z/IZroljtpDNRknOHM0vtcFBQ\""
        },
        "duration": 1196.4071,
        "data": {
            "id": "68edc851be17d0062df58a18",
            "purpose": "login",
            "info": {
                "device": {},
                "app": {},
                "location": {},
                "region": {}
            },
            "status": "active",
            "timeStamp": "2025-10-14T03:49:37.171Z",
            "user": {
                "id": "5eee1115e43f977b817c02d3",
                "email": "admin@applegos.in",
                "profile": {
                    "firstName": "Admin",
                    "lastName": "User"
                }
            },
            "role": {
                "id": "5eee1115e43f977b817c02d5",
                "code": "admin.user10269",
                "type": {
                    "id": "5eee1115e43f977b817c02d4",
                    "code": "tenant.admin"
                }
            },
            "permissions": [],
            "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlS2V5IjoiZjViMGU2NzEtN2FmNi1mOGIyLTYyNDQtODQxNmU1NGYzYjdkIiwic2Vzc2lvbklkIjoiNjhlZGM4NTFiZTE3ZDAwNjJkZjU4YTE4IiwidGVuYW50Q29kZSI6Im9wZW5hZ2UiLCJpYXQiOjE3NjA0MTM3NzcsImV4cCI6MTc2MDUwMDE3N30.v407_j5uM2ejuPYLAIto1sb5yvswraYfR0biqwzdaTQ",
            "expiry": "2025-10-15T03:49:37.169Z",
            "refresh": {}
        }
    };

    const request = manifest.request;


    if (manifest.validations?.length) {

    }
    return { status: 'failed', response: res.data };

    // return { status: 'passed', response: res.data };
}

module.exports = { runManifest };
