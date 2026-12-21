export const config = {
    databaseEndpoint: import.meta.env.PROD ? "/database/" : "http://localhost:8080/database/",
    apiEndpoint: import.meta.env.PROD ? "/api/" : 'http://localhost:8080/api',
}