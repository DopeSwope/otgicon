
import React, { useEffect, useState } from 'react';
import { usePortfolios } from '@/hooks/usePortfolios';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import PortfolioForm from './PortfolioForm';
import PortfolioMediaManager from './PortfolioMediaManager';

export default function PortfolioManagementPanel() {
  const { portfolios, loading, fetchPortfolios, createPortfolio, updatePortfolio, deletePortfolio } = usePortfolios();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState(null);
  const [managingMediaFor, setManagingMediaFor] = useState(null);

  useEffect(() => {
    fetchPortfolios(true);
  }, [fetchPortfolios]);

  const handleCreateNew = () => {
    setEditingPortfolio(null);
    setIsFormOpen(true);
  };

  const handleEdit = (portfolio) => {
    setEditingPortfolio(portfolio);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data) => {
    if (editingPortfolio) {
      await updatePortfolio(editingPortfolio.id, data);
    } else {
      await createPortfolio(data);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this portfolio?')) {
      await deletePortfolio(id);
    }
  };

  const togglePublish = async (portfolio) => {
    await updatePortfolio(portfolio.id, { is_published: !portfolio.is_published });
  };

  if (managingMediaFor) {
    return <PortfolioMediaManager portfolio={managingMediaFor} onBack={() => { setManagingMediaFor(null); fetchPortfolios(true); }} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-playfair font-bold">Portfolio Management</h1>
          <p className="text-muted-foreground">Create and manage your portfolio collections.</p>
        </div>
        <Button onClick={handleCreateNew}><Plus className="w-4 h-4 mr-2" /> New Portfolio</Button>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Portfolio</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Media</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></TableCell></TableRow>
            ) : portfolios.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No portfolios found.</TableCell></TableRow>
            ) : (
              portfolios.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium flex items-center gap-3">
                    {p.thumbnail_url ? (
                      <img src={p.thumbnail_url} alt={p.name} className="w-10 h-10 object-cover rounded-md bg-muted" />
                    ) : (
                      <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center text-muted-foreground"><ImageIcon className="w-4 h-4" /></div>
                    )}
                    {p.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">/{p.slug}</TableCell>
                  <TableCell>{p.portfolio_media?.[0]?.count || 0} items</TableCell>
                  <TableCell>
                    <Badge 
                      variant={p.is_published ? "default" : "secondary"} 
                      className="cursor-pointer"
                      onClick={() => togglePublish(p)}
                    >
                      {p.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setManagingMediaFor(p)}>Manage Media</Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PortfolioForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={editingPortfolio}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
