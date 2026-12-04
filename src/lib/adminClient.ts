'use client'

import axios, { AxiosInstance } from 'axios'

export function adminClient(token?: string | null): AxiosInstance {
  return axios.create({
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
}
