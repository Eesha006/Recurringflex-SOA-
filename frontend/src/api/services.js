import api from './client.js';

// Every function here maps 1:1 to a real controller method in the backend.
const d = (p) => p.then((r) => r.data);

export const userApi = {
  register: (body) => d(api.post('/api/users/register', body)),   // UserController.register
  login: (body) => d(api.post('/api/users/login', body)),         // UserController.login
  list: () => d(api.get('/api/users')),                           // UserController.listUsers
  get: (id) => d(api.get(`/api/users/${id}`))                     // UserController.getUser
};

export const planApi = {
  list: () => d(api.get('/api/subscriptions/plans')),             // SubscriptionController.getPlans
  get: (id) => d(api.get(`/api/subscriptions/plans/${id}`)),      // SubscriptionController.getPlan
  create: (body) => d(api.post('/api/subscriptions/plans', body)) // SubscriptionController.createPlan
};

export const subscriptionApi = {
  list: () => d(api.get('/api/subscriptions')),                              // getAll
  get: (id) => d(api.get(`/api/subscriptions/${id}`)),                       // getById
  byUser: (userId) => d(api.get(`/api/subscriptions/user/${userId}`)),       // getByUser
  activate: (body) => d(api.post('/api/subscriptions/activate', body)),      // activate -> PAYMENT-SERVICE
  renew: (id) => d(api.post(`/api/subscriptions/${id}/renew`)),              // renew    -> PAYMENT-SERVICE
  cancel: (id) => d(api.post(`/api/subscriptions/${id}/cancel`))             // cancel
};

export const paymentApi = {
  list: () => d(api.get('/api/payments')),                                   // PaymentController.all
  bySubscription: (id) => d(api.get(`/api/payments/subscription/${id}`)),    // bySubscription
  authorize: (body) => d(api.post('/api/payments/authorize', body))          // authorize (mock)
};
