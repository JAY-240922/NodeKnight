const getCurrentUser = () => {
  return JSON.parse(sessionStorage.getItem("currentUser"));
};

export default getCurrentUser