import type { Metadata } from 'next';
import { MigrationPageClient } from '../components/MigrationPageClient';

export const metadata: Metadata = {
  title: '2.0 Migration Guide — Nebula Design System',
  description:
    'Complete migration guide outlining every difference between Nebula 0.X.X (0.0.x–0.3.x) and Nebula 2.0 (nebula-ds-react-library 1.0.1).',
};

export default function MigrationPage() {
  return <MigrationPageClient />;
}
