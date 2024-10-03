import axios from 'axios';

const strapiApi = axios.create({
  baseURL: `${process.env.STRAPI_BASE_URL}/api`, 
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
  },
});

export default strapiApi;
