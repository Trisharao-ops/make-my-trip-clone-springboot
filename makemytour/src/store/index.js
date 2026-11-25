import { configureStore, createSlice } from "@reduxjs/toolkit";


const saveusertolocalstorage = (user) => {
  if (typeof window !== "undefined" && localStorage) {
    localStorage.setItem("user", JSON.stringify(user));
  }
};
const initialState = {
  user: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      saveusertolocalstorage(action.payload);
    },
    clearUser: (state) => {
      state.user = null;
      if (typeof window !== "undefined" && localStorage) {
        localStorage.removeItem("user");
      }
    },
  },
});
const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    notifications: [],
  },
  reducers: {
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});
export const { setUser, clearUser } = userSlice.actions;

export const {
  addNotification,
  clearNotifications,
} = notificationSlice.actions;

const store = configureStore({
  reducer: {
    user: userSlice.reducer,
    notifications: notificationSlice.reducer,
  },
});
export default store;
