import { Routes, Route } from 'react-router-dom';
import AutomationsList from './AutomationsList';
import AutomationBuilder from './AutomationBuilder';

export default function Automations() {
  return (
    <Routes>
      <Route path="/" element={<AutomationsList />} />
      <Route path="/:id" element={<AutomationBuilder />} />
    </Routes>
  );
}
