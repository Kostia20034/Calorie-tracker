import AsyncStorage from '@react-native-async-storage/async-storage';

// Hosted, the app and the API share one address, so this stays empty.
// For local development it is set in .env.development.
const API_URL = `${process.env.EXPO_PUBLIC_API_URL ?? ''}/v1/api`;
const TOKEN_KEY = 'calorie-tracker-token';

export type MealCategory = 'breakfast' | 'lunch' | 'dinner';
export type Nutrition = { calories: number; protein: number; carbs: number; fat: number };
export type FoodValues = Nutrition & { name: string; serving_size_grams: number };
export type Food = FoodValues & { id: number };
export type MenuItem = Nutrition & {
  id: number;
  category: MealCategory;
  quantity: number;
  food_name: string;
};
export type DailyMenu = { date: string; items: MenuItem[]; totals: Nutrition };
export type Insights = {
  logged_days: number;
  average_calories: number;
  average_protein: number;
  average_carbs: number;
  average_fat: number;
  days: (Nutrition & { date: string })[];
};
export type Goals = {
  calorie_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fat_goal: number;
};
export type User = Goals & { id: number; email: string };
export type Photo = { uri: string; name: string };

let token: string | null = null;
let onSessionExpired = () => {};

/** App.tsx uses this to show the sign-in screen when the server ends the session. */
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

/** Every call to the server goes through here. It throws an Error with a readable message. */
async function request<T>(method: string, path: string, body?: object): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body instanceof FormData ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  if (response.ok) return response.json();

  if (response.status === 401 && token) {
    await signOut();
    onSessionExpired();
  }
  const answer = await response.json().catch(() => null);
  if (typeof answer?.detail === 'string') throw new Error(answer.detail);
  throw new Error(
    response.status === 422
      ? 'The server did not accept these values. Check them and try again.'
      : 'Something went wrong. Please try again.',
  );
}

// Account
export async function signIn(email: string, password: string): Promise<User> {
  const form = new FormData();
  form.append('username', email);
  form.append('password', password);
  const answer = await request<{ access_token: string }>('POST', '/auth/login', form);
  token = answer.access_token;
  await AsyncStorage.setItem(TOKEN_KEY, token);
  return getUser();
}

export async function signUp(email: string, password: string): Promise<User> {
  await request('POST', '/auth/register', { email, password });
  return signIn(email, password);
}

/** Sign in with the token saved on this phone, if there is one. */
export async function restoreSession(): Promise<User | null> {
  token = await AsyncStorage.getItem(TOKEN_KEY);
  return token ? getUser() : null;
}

export async function signOut() {
  token = null;
  await AsyncStorage.removeItem(TOKEN_KEY);
}

const getUser = () => request<User>('GET', '/auth/me');
export const saveGoals = (goals: Goals) => request<User>('PATCH', '/auth/goals', goals);

// Saved foods
export const searchFoods = (name: string) =>
  request<Food[]>('GET', `/foods/search?name=${encodeURIComponent(name)}`);
export const createFood = (food: FoodValues) => request<Food>('POST', '/foods/manual', food);
export const createFoodWithAi = (description: string) =>
  request<Food>('POST', '/foods/from-description', { description });
export const updateFood = (id: number, food: FoodValues) =>
  request<Food>('PUT', `/foods/${id}`, food);
export const deleteFood = (id: number) => request('DELETE', `/foods/${id}`);

// Meals
export const getMenu = (date: string) => request<DailyMenu>('GET', `/menu?date=${date}`);
export const logFood = (date: string, category: MealCategory, foodId: number) =>
  request('POST', '/menu/items', { date, category, food_id: foodId, quantity: 1 });
export const updateMenuItem = (id: number, quantity: number) =>
  request('PATCH', `/menu/items/${id}`, { quantity });
export const deleteMenuItem = (id: number) => request('DELETE', `/menu/items/${id}`);

export async function logPhoto(date: string, category: MealCategory, photo: Photo) {
  const file = await fetch(photo.uri).then((response) => response.blob());
  const form = new FormData();
  form.append('image', file, photo.name);
  return request('POST', `/menu/from-image?date=${date}&category=${category}`, form);
}

export const getInsights = (endDate: string) =>
  request<Insights>('GET', `/insights?end_date=${endDate}`);
