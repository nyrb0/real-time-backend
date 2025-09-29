let users = [];

const trimStr = (str) => str.trim().toLowerCase();

const findUser = (user) => {
  const userName = trimStr(user.name);
  const userRoom = trimStr(user.room);
  return users.find(
    (user) => trimStr(user.name) === userName && trimStr(user.room) === userRoom
  );
};

// add user | register to rooom
const addUser = ({ name, room, socketId }) => {
  const isExists = findUser({ name, room });
  const currentUser = isExists || { name, room, owner: false, socketId };

  if (!isExists && !users.some((u) => u.room === room)) {
    currentUser.owner = true;
  }

  !isExists && users.push(currentUser);
  return { isExists: !!isExists, user: currentUser };
};

const getRoomUsers = (room) => users.filter((u) => u.room === room);

// remove user in channe;
const removeUser = (user) => {
  const foundUser = findUser(user);

  if (foundUser) {
    users = users.filter(
      ({ room, name }) => room === foundUser.room && name !== foundUser.name
    );
  }

  return foundUser;
};
module.exports = { addUser, findUser, getRoomUsers, users, removeUser };
