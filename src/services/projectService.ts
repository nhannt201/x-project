import { ProjectParams } from '@/types/project';
import axios from '../utils/strapiApi';

export const getProjects = async (params?: ProjectParams) => {
  const response = await axios.get('/projects', {params}); 
  return response.data;
};

export const createProject = async (post: { title: string; content: string }) => {
  const response = await axios.post('/projects', { data: post });
  return response.data;
};

export const updateProject = async (id: number, post: { title: string; content: string }) => {
  const response = await axios.put(`/projects/${id}`, { data: post });
  return response.data;
};

export const deleteProject = async (id: number) => {
  const response = await axios.delete(`/projects/${id}`);
  return response.data;
};
