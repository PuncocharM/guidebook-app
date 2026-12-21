export const config = {
    ROOT_PATH: import.meta.env.PROD ? "/database/" : "http://localhost:8080/database/",
    apiEndpoint: 'http://localhost:8080/api',
}