import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '10s', target: 5 },
        { duration: '20s', target: 10 },
        { duration: '10s', target: 0 }
    ],
    thresholds: {
        http_req_duration: ['p(95)<1000'],
        http_req_failed: ['rate<0.01'],
        checks: ['rate>0.99']
    }
};

export default function () {
    const url = __ENV.BASE_URL || 'http://localhost:8080';
    const response = http.get(url);

    check(response, {
        'Status is 200': (r) => r.status === 200,
        'Calculator is available': (r) =>
            r.body.includes('BP Category Calculator'),
        'Pressure scale is available': (r) =>
            r.body.includes('Blood Pressure Scale')
    });

    sleep(1);
}