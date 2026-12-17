# Tasks

## 1. Resolución del contexto

- [ ] 1.1 `lib/company-context.ts#getUserCompanies(userId)` (empresas de `users_user_companies`, `id` ascendente) y `resolveActiveCompany(user, cookie)` con `// TODO(review)` en la validación de pertenencia. Verificación: tests de primer acceso y de empresa guardada ajena.
- [ ] 1.2 Cookie firmada `company_id` (HMAC `AUTH_SECRET`, `httpOnly`, `sameSite=lax`): `setActiveCompany`, `readActiveCompany`, `clearActiveCompany`. Verificación: test de cookie manipulada ignorada.
- [ ] 1.3 `requireActiveCompany()` para pantallas y APIs operativas; `null` sin empresas. Verificación: tests de lista filtrada y de usuario sin empresas (con un modelo de prueba con `companyId`).
- [ ] 1.4 `getMapCenter(company)` con el centro por defecto 4.145152 / -73.613312 / zoom 6 (constantes `DEFAULT_LATITUDE`, `DEFAULT_LONGITUDE`, `DEFAULT_ZOOM`). Verificación: test de empresa sin zona.

## 2. Rutas

- [ ] 2.1 `POST /companies/set_company`: valida pertenencia (`403` si no), guarda la cookie y redirige al `Referer` del mismo origen o a `/`. Verificación: tests de cambio y de empresa ajena.
- [ ] 2.2 `POST /companies/set_company-session`: misma validación, responde `200`. Verificación: test.
- [ ] 2.3 `middleware.ts`: rama para `/public/:slug/:id` que guarda la empresa `id` en la cookie (con `// TODO(review)` sobre el significado de `<id>`), sin exigir login. Verificación: test de la ruta pública.
- [ ] 2.4 El logout de 035 (`/auth/logout`) llama a `clearActiveCompany()`. Verificación: test salir y volver a entrar.

## 3. Interfaz

- [ ] 3.1 Componente `CompanySwitcher` (shadcn/ui `select` o `dropdown-menu`) en la cabecera del `sidebar` con las empresas del usuario, que postea a `/companies/set_company`. Verificación: test e2e de cambio de empresa.
- [ ] 3.2 Cabecera del `sidebar` con `logo`, `sidebarBackground` y `textColor` de la empresa activa y rótulo del ítem de emergencias "{eventName}s" / "Emergencias". Verificación: tests de render con y sin `eventName`.

## 4. Verificación

- [ ] 4.1 Un test por `#### Scenario:` de `specs/company-context/spec.md`, todos en verde.
- [ ] 4.2 `openspec validate 036-company-context --strict` pasa.
