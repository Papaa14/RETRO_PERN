const store = {
  currentUser: null,
  notifications: [],
  activeBookings: 0,

  set(key, value) {
    this[key] = value;
  },

  get(key) {
    return this[key];
  },
};

module.exports = store;
