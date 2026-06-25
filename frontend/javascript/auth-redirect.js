/** Shared post-login redirect — do not link admin/teacher URLs on public pages */
export function redirectAfterLogin(user) {
  if (!user) {
    window.location.href = 'main.html';
    return;
  }
  if (user.canAccessAdmin) {
    window.location.href = 'admin.html';
    return;
  }
  if (user.role === 'teacher') {
    window.location.href = 'teacher.html';
    return;
  }
  window.location.href = 'main.html';
}
