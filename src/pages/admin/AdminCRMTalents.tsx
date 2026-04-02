import AdminLayout from '@/components/admin/AdminLayout';
import CRMTalentsTable from '@/components/admin/crm-talents/CRMTalentsTable';

const AdminCRMTalentsInner = () => {
  return <CRMTalentsTable />;
};

const AdminCRMTalents = () => {
  return (
    <AdminLayout title="CRM Talents" description="Gestion des leads School Talents">
      <AdminCRMTalentsInner />
    </AdminLayout>
  );
};

export default AdminCRMTalents;
