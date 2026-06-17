import AdminLayout from '@/components/admin/AdminLayout';
import VisualEmailEditor from '@/components/admin/email-editor/VisualEmailEditor';

export default function AdminEmailVisualEditor() {
  return (
    <AdminLayout title="Éditeur visuel d'email" description="Modifiez vos emails sans toucher au HTML.">
      <VisualEmailEditor />
    </AdminLayout>
  );
}
