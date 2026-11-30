import{c as l,j as e,L as r}from"./index-BJzxiPes.js";/**
 * @license lucide-react v1.77.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c={name:"chevron-right",size:24,node:[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]};c.node;const t=l(c);function d({items:a}){return e.jsxs("nav",{className:"breadcrumbs","aria-label":"Breadcrumb",children:[e.jsx(r,{to:"/",children:"Home"}),a.map(n=>e.jsxs("span",{children:[e.jsx(t,{size:13}),n.to?e.jsx(r,{to:n.to,children:n.label}):e.jsx("span",{"aria-current":"page",children:n.label})]},n.label))]})}function h({eyebrow:a,title:n,description:s,align:i="left"}){return e.jsxs("div",{className:`section-heading ${i==="center"?"centered":""}`,children:[a&&e.jsx("span",{className:"eyebrow",children:a}),e.jsx("h2",{children:n}),s&&e.jsx("p",{children:s})]})}export{d as B,h as S};
