# Screens and UI design

## Sign in

![Classroom sign-in page with email, password, and student account registration](images/sign-in.png)

Returning users sign in with email and password. **Create a student account** lets a student register before joining a class. Administrators manage teacher and admin accounts through the workspace.

## Admin dashboard

![Admin dashboard showing summary counts, a capacity warning, and enrollment and user charts](images/dashboard.png)

The dashboard shows user, department, class, and enrollment totals. Its charts track enrollment trends, user roles, classes by department, and seat availability. The capacity warning links to near-capacity and full classes. Administrators can also create a class from this screen.

## Student workspace

![Student My Classes screen in dark mode with an invite code field and enrolled classes](images/my-classes.png)

Students use **Join a class** to enter an invite code and **My Classes** to find their enrolled classes. Search, status, and capacity filters narrow the list. **View** opens the class details, where students can see the subject, teacher, and schedule. Teachers use the class detail page to manage the roster and rotate invite codes for their assigned classes.

Screenshots show the local application with fictional accounts and classroom data.

## Color scheme

The interface uses a cool slate background, mauve for primary actions and focus, and cyan for accent states. Cards, borders, and text have theme-specific colors. The light theme uses dark slate text over pale surfaces. The dark theme uses lighter slate text over charcoal surfaces.

| UI token | Light | Dark | Where it appears |
| --- | --- | --- | --- |
| Background | `oklch(0.9578 0.0058 264.5321)` | `oklch(0.2155 0.0254 284.0647)` | Page canvas |
| Card | `oklch(1.0000 0 0)` | `oklch(0.2429 0.0304 283.9110)` | Forms, panels, and dashboard cards |
| Foreground | `oklch(0.4355 0.0430 279.3250)` | `oklch(0.8787 0.0426 272.2767)` | Main text |
| Primary | `oklch(0.5547 0.2503 297.0156)` | `oklch(0.7871 0.1187 304.7693)` | Primary actions and focus ring |
| Accent | `oklch(0.6820 0.1448 235.3822)` | `oklch(0.8467 0.0833 210.2545)` | Accent and hover surfaces |
| Destructive | `oklch(0.5505 0.2155 19.8095)` | `oklch(0.7556 0.1297 2.7642)` | Errors, destructive actions, and full-capacity badges |

| Dashboard capacity | Light | Dark | Meaning |
| --- | --- | --- | --- |
| Available | Teal `#179299` | Teal `#94e2d5` | Below 80% occupied |
| Near capacity | Orange `#fe640b` | Peach `#fab387` | At least 80% occupied with open seats |
| Full | Red `#d20f39` | Pink-red `#f38ba8` | No open seats |

Text labels and seat counts accompany capacity colors. The role chart uses mauve for students, blue for teachers, and pink for admins. Users can select **Light**, **Dark**, or **System**. On narrower screens, the dashboard stacks its cards, the sidebar can collapse, and class tables hide lower-priority columns as space runs out.

Theme values live in [`src/App.css`](../src/App.css). Dashboard chart colors and layout rules live in [`src/classroom.css`](../src/classroom.css).
