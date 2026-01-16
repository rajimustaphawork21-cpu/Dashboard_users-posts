export default [
  {
    title: 'Home',
    to: { name: 'root' },
    icon: { icon: 'tabler-smart-home' },
  },
 {
    title: 'users',
    icon: { icon: 'tabler-users' },
    children: [
      {
        title: 'Users List',
        to: 'users-list',
        icon: { icon: 'tabler-calendar-user' },
      },
      {
        title: 'Users Add',
        to: 'users-add',
        icon: { icon: 'tabler-user-plus' },
      },
    ],},
  {
    title: 'posts',
    icon: { icon: 'tabler-layout-list' },
    children: [
      {
        title: 'Posts List',
        to: 'posts-list',
        icon: { icon: 'tabler-browser-share' },
      },
      {
        title: 'Posts Add',
        to: 'posts-add',
        icon: { icon: 'tabler-circle-plus' },
      },
    ],
  },
]
