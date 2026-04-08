import React from 'react';
import {render, screen, fireEvent} from "@testing-library/react"

interface Param {
  id: number;
  name: string;
  type: 'string';
}

interface ParamValue {
  paramId: number;
  value: string;
}

interface Color {
  id?: number;
  name?: string;
}

interface Model {
  paramValues: ParamValue[];
  colors: Color[];
}

interface Props {
  params: Param[];
  model: Model;
}

interface State {
  paramValues: Map<number, string>;
}

const TextParamInput: React.FC<{
  param: Param;
  value: string;
  onChange: (paramId: number, value: string) => void;
}> = ({ param, value, onChange }) => {
  return (
    <div className="param-editor__field" data-testid={`param-field-${param.id}`} style={{display: "flex", justifyContent: "space-between"}}>
      <label htmlFor={`param-${param.id}`} className="param-editor__label">
        {param.name}
      </label>
      <input
        id={`param-${param.id}`}
        type="text"
        value={value || ''}
        onChange={(e) => onChange(param.id, e.target.value)}
        className="param-editor__input"
        data-testid={`param-input-${param.id}`}
      />
    </div>
  );
};

const ParamInputFactory = {
  createInput: (
    param: Param,
    value: string,
    onChange: (paramId: number, value: string) => void
  ): React.ReactNode => {
    switch (param.type) {
      case 'string':
        return (
          <TextParamInput
            key={param.id}
            param={param}
            value={value}
            onChange={onChange}
          />
        );
      default:
        return null;
    }
  }
};

class ParamEditor extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    
    const paramValues = new Map<number, string>();
    props.model.paramValues.forEach(pv => {
      paramValues.set(pv.paramId, pv.value);
    });
    
    this.state = {
      paramValues
    };
  }

  private handleParamChange = (paramId: number, value: string) => {
    this.setState(prevState => {
      const newParamValues = new Map(prevState.paramValues);
      newParamValues.set(paramId, value);
      return { paramValues: newParamValues };
    });
  };

  public getModel(): Model {
    const paramValues: ParamValue[] = [];
    
    this.state.paramValues.forEach((value, paramId) => {
      paramValues.push({ paramId, value });
    });
    
    this.props.params.forEach(param => {
      if (!this.state.paramValues.has(param.id)) {
        paramValues.push({ paramId: param.id, value: '' });
      }
    });
    
    return {
      paramValues,
      colors: this.props.model.colors || [] 
    };
  }

  render() {
    return (
      <div className="param-editor" data-testid="param-editor">
        <h3 className="param-editor__title">Редактор параметров</h3>
        <div className="param-editor__fields" style={{alignItems: "center"}}>
          {this.props.params.map(param => 
            ParamInputFactory.createInput(
              param,
              this.state.paramValues.get(param.id) || '',
              this.handleParamChange
            )
          )}
        </div>
      </div>
    );
  }
}

// Тесты
if (process.env.NODE_ENV === 'test') {
  describe('ParamEditor', () => {
    const mockParams: Param[] = [
      { id: 1, name: 'Назначение', type: 'string' },
      { id: 2, name: 'Длина', type: 'string' },
      { id: 3, name: 'Цвет', type: 'string' }
    ];

    const mockModel: Model = {
      paramValues: [
        { paramId: 1, value: 'повседневное' },
        { paramId: 2, value: 'макси' }
      ],
      colors: []
    };

    it('должен отображать все поля параметров', () => {
      render(
        <ParamEditor
          params={mockParams}
          model={mockModel}
        />
      );

      expect(screen.getByTestId('param-field-1')).toBeInTheDocument();
      expect(screen.getByTestId('param-field-2')).toBeInTheDocument();
      expect(screen.getByTestId('param-field-3')).toBeInTheDocument();
    });

    it('getModel должен возвращать корректную структуру после изменений', () => {
      const editorRef = React.createRef<ParamEditor>();
      
      render(
        <ParamEditor
          ref={editorRef}
          params={mockParams}
          model={mockModel}
        />
      );

      const input1 = screen.getByTestId('param-input-1');
      const input2 = screen.getByTestId('param-input-2');
      const input3 = screen.getByTestId('param-input-3');

      fireEvent.change(input1, { target: { value: 'вечернее' } });
      fireEvent.change(input2, { target: { value: 'мини' } });
      fireEvent.change(input3, { target: { value: 'красный' } });

      const result = editorRef.current?.getModel();
      expect(result?.paramValues).toHaveLength(3);
    });
    
    it('должен корректно инициализироваться значениями из model.paramValues', () => {
      render(
        <ParamEditor
          params={mockParams}
          model={mockModel}
        />
      );

      const input1 = screen.getByTestId('param-input-1') as HTMLInputElement;
      const input2 = screen.getByTestId('param-input-2') as HTMLInputElement;
      const input3 = screen.getByTestId('param-input-3') as HTMLInputElement;

      expect(input1.value).toBe('повседневное');
      expect(input2.value).toBe('макси');
      expect(input3.value).toBe('');
    });
  });
}

export { ParamEditor };
export type { Param, ParamValue, Model, Props };



