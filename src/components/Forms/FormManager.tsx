import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Badge } from '../ui/Badge';
import { Plus, FileText, Calendar, CheckCircle } from 'lucide-react';

export function FormManager() {
  const { state, dispatch } = useApp();
  const { forms, currentUser } = state;
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [newForm, setNewForm] = useState({
    title: '',
    description: '',
    expiryDate: '',
    fields: [
      {
        fieldId: '1',
        type: 'text' as const,
        label: '',
        required: true
      }
    ]
  });

  const handleCreateForm = (e: React.FormEvent) => {
    e.preventDefault();
    
    const form = {
      formId: Date.now().toString(),
      ...newForm,
      creationDate: new Date().toISOString(),
      responses: 0
    };

    dispatch({ type: 'ADD_FORM', payload: form });
    setShowCreateForm(false);
    setNewForm({
      title: '',
      description: '',
      expiryDate: '',
      fields: [
        {
          fieldId: '1',
          type: 'text',
          label: '',
          required: true
        }
      ]
    });
  };

  const addField = () => {
    setNewForm({
      ...newForm,
      fields: [
        ...newForm.fields,
        {
          fieldId: Date.now().toString(),
          type: 'text',
          label: '',
          required: false
        }
      ]
    });
  };

  const updateField = (index: number, field: any) => {
    const updatedFields = [...newForm.fields];
    updatedFields[index] = field;
    setNewForm({ ...newForm, fields: updatedFields });
  };

  const removeField = (index: number) => {
    if (newForm.fields.length > 1) {
      setNewForm({
        ...newForm,
        fields: newForm.fields.filter((_, i) => i !== index)
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading text-textPrimary">Digital Forms</h1>
        {currentUser?.role === 'teacher' && (
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Form
          </Button>
        )}
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card variant="elevated">
          <form onSubmit={handleCreateForm} className="space-y-6">
            <h3 className="text-lg font-semibold text-textPrimary">Create New Form</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Form Title"
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                required
              />
              
              <Input
                label="Expiry Date"
                type="datetime-local"
                value={newForm.expiryDate}
                onChange={(e) => setNewForm({ ...newForm, expiryDate: e.target.value })}
                required
              />
            </div>

            <TextArea
              label="Description"
              value={newForm.description}
              onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
              rows={3}
              required
            />

            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-textPrimary">Form Fields</h4>
                <Button type="button" variant="outline" size="sm" onClick={addField}>
                  Add Field
                </Button>
              </div>
              
              <div className="space-y-4">
                {newForm.fields.map((field, index) => (
                  <div key={field.fieldId} className="p-4 border border-gray-200 rounded-md">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        label="Field Label"
                        value={field.label}
                        onChange={(e) => updateField(index, { ...field, label: e.target.value })}
                        required
                      />
                      
                      <div>
                        <label className="block text-sm font-medium text-textPrimary mb-1">
                          Field Type
                        </label>
                        <select
                          value={field.type}
                          onChange={(e) => updateField(index, { ...field, type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="text">Text</option>
                          <option value="textarea">Long Text</option>
                          <option value="select">Dropdown</option>
                          <option value="checkbox">Checkbox</option>
                        </select>
                      </div>
                      
                      <div className="flex items-end space-x-2">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) => updateField(index, { ...field, required: e.target.checked })}
                            className="mr-2"
                          />
                          <span className="text-sm text-textPrimary">Required</span>
                        </label>
                        {newForm.fields.length > 1 && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeField(index)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create Form</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Forms List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forms.map((form) => {
          const isExpired = new Date(form.expiryDate) < new Date();
          
          return (
            <Card key={form.formId} variant="elevated">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-textPrimary">{form.title}</h3>
                    <p className="caption mt-1">{form.description}</p>
                  </div>
                  <Badge variant={isExpired ? 'error' : 'success'}>
                    {isExpired ? 'Expired' : 'Active'}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm text-textSecondary">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Expires: {new Date(form.expiryDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {form.responses || 0} responses
                  </div>
                </div>

                <div className="flex space-x-2">
                  {currentUser?.role === 'parent' && !isExpired && (
                    <Button size="sm" className="flex-1">
                      Fill Form
                    </Button>
                  )}
                  {currentUser?.role === 'teacher' && (
                    <Button variant="outline" size="sm" className="flex-1">
                      View Responses
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {forms.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-textSecondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-textPrimary mb-2">No Forms Available</h3>
            <p className="caption">
              {currentUser?.role === 'teacher' 
                ? "Create your first digital form to collect information from parents."
                : "No forms are currently available to fill out."
              }
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}