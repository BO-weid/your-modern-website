import AdminLayout from '@/components/admin/AdminLayout';
import CRMTalentsTable from '@/components/admin/crm-talents/CRMTalentsTable';

const AdminCRMTalents = () => {
  return (
    <AdminLayout title="CRM Talents" description="Gestion des leads School Talents">
      <div className="-m-4 lg:-m-6 bg-[#FAFAF7] min-h-[calc(100vh-4rem)] p-6 text-[#1A1A1A]">
        <h1 className="text-[28px] font-bold text-[#1A1A1A] mb-6 tracking-tight">CRM Talents</h1>
        <CRMTalentsTable />
      </div>
    </AdminLayout>
  );
};

export default AdminCRMTalents;
