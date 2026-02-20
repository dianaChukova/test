import React from 'react';
import { ParamEditor } from './ParamEditor'; 

function App() {
  const params = [
    { id: 1, name: "Назначение", type: "string" as const },
    { id: 2, name: "Длина", type: "string" as const }
  ];

  const model = {
    paramValues: [
      { paramId: 1, value: "повседневное" },
      { paramId: 2, value: "макси" }
    ],
    colors: []
  };

  const editorRef = React.useRef<ParamEditor>(null);

  const handleSave = () => {
    if (editorRef.current) {
      const updatedModel = editorRef.current.getModel();
      console.log('Сохраненная модель:', updatedModel);
      alert('Модель сохранена! Проверьте консоль');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '300px', margin: '0 auto' }}>

      <ParamEditor
        ref={editorRef}
        params={params}
        model={model}
      />
      
      <button 
        onClick={handleSave}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Сохранить
      </button>
    </div>
  );
}

export default App;