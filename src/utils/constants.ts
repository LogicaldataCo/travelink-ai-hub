// Static configuration constants for the application.

import { Icons } from '../assets/icons';

export const newAppIconBase64 = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkMSIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6cmdiKDAsMTIzLDI1NSk7c3RvcC1vcGFjaXR5OjEiIC8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjpyZ2IoMCwyMTIsMjU1KTtzdG9wLW9wYWNpdHk6MSIgLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjIwIiByeT0iMjAiIGZpbGw9InVybCgjZ3JhZDEpIi8+PHBhdGggZD0iTSAyNSw3NSA0MCw0MCA3NSwyNSA2MCw2MCBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNGRkZGRkYiIHN0cm9rZS11aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGNpcmNsZSBjeD0iMjUiIGN5PSI3NSIgcj0iNSIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSI0MCIgY3k9IjQwIiByPSI0IiBmaWxsPSJ3aWRlIi8+PGNpcmNsZSBjeD0iNzUiIGN5PSIyNSIgcj0iNSIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSIzIiBmaWxsPSJ3aGl0ZSIvPjxwYXRoIGQ9Ik0gNDAsNDAgQyA1MCw1MCA1MCw1MCA2MCw2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtZGFzaGFycmF5PSIzIi8+PC9zdmc+`;

export const baseTasks = [
    { id: 'newWorkflow', name: 'Create Custom Workflow', icon: Icons.PlusCircle, isAction: true },
    { id: 'fullCampaign', name: 'Full Marketing Campaign', icon: Icons.Campaign },
    { id: 'freestylePrompt', name: 'Freestyle Prompt', icon: Icons.Freestyle },
    { id: 'logoDesigner', name: 'Logo Designer', icon: Icons.Logo },
    { id: 'dataAnalyst', name: 'Data Analyst', icon: Icons.Data },
    { id: 'marketingStrategist', name: 'Marketing Strategist', icon: Icons.Marketing },
    { id: 'travelSpecialist', name: 'Travel Specialist', icon: Icons.Travel },
    { id: 'seoExpert', name: 'SEO Expert', icon: Icons.SEO },
    { id: 'paidMediaSpecialist', name: 'Paid Media Specialist', icon: Icons.PaidMedia },
    { id: 'contentWriter', name: 'Content Writer', icon: Icons.Content },
    { id: 'socialMediaManager', name: 'Social Media Manager', icon: Icons.Social },
    { id: 'customerService', name: 'Customer Service', icon: Icons.CustomerService },
];

export const workflowOrder = [
    'dataAnalyst', 'marketingStrategist', 'travelSpecialist', 'seoExpert',
    'paidMediaSpecialist', 'contentWriter', 'socialMediaManager'
];
