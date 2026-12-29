import React, { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GridStyle, MosaicDataTableHeadExtraRowEndPlugin, MosaicDataTableHeadCellContentRenderPlugin } from "../../types/table-types";
import { MosaicDataTableHeadRow } from "../../MosaicDataTableHeadRow";
import { Box, debounce, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, styled, TextField } from "@mui/material";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';
import { DockedDiv } from "../style";
import { ColumnDefFilter, Filter, FilterRowStore, FilterValue, useRowFilter } from "../../util/filter-row-store";
import { DatePicker, DateTimePicker, TimePicker } from "@mui/x-date-pickers";
import { useLocalizationContext } from "@mui/x-date-pickers/internals";

// x-date-pickers v7 exposes the date adapter as `utils`, v8+ as `adapter`
const getDateAdapter = (context: any) => context.adapter ?? context.utils;



export const FilterRowPlugin = (props: {
    visible?: boolean,
    filterChanged: (filter: Filter) => void,
    filterColumns: Record<string, ColumnDefFilter | Exclude<ColumnDefFilter['type'], 'select'>>,
    key: string,
	store: FilterRowStore
}): MosaicDataTableHeadExtraRowEndPlugin & MosaicDataTableHeadCellContentRenderPlugin => {

    return {
        scope: ['head-extra-row-end', 'head-cell-content-render'] as const,
        getHeadExtraRowEnd: ({columns, gridApi}) => {

            if (!props.visible) {
                return null;
            }

            return (
                <MosaicDataTableHeadRow
                    key={`sys_extra_row_${props.key}`}
                    headCells={columns}
                    gridApi={{current:gridApi}}
                    caller={props.key}
                    // Applied by the MUI row as `sx`, nested selectors included
                    sx={{
                        '> th': {

                            '&:first-child>.MosaicDataTable-filter-row-docked': {
                                borderTopLeftRadius: '5px',
                                borderBottomLeftRadius: '5px',
                            },
                            '&:last-child>.MosaicDataTable-filter-row-docked': {
                                borderTopRightRadius: '5px',
                                borderBottomRightRadius: '5px',
                            },
                        }
                    } as GridStyle}
                />
            )
        },
        renderHeadCellContent: ({headcell, gridApi, caller, children}) => {

            if (caller != props.key) {
				return children;
			}

			const filterDef = props.filterColumns[headcell.id]
			if (!filterDef) {
				return <DockedWrapper key={headcell.id} className="MosaicDataTable-filter-row-docked">{children}</DockedWrapper>;
			}

			const typeDef = typeof filterDef === 'string' ? filterDef : filterDef.type;
			const selectOptions = typeof filterDef != 'string' && filterDef.type == 'select' ? filterDef.selectOptions : undefined;
			const defaultOperator = typeof filterDef != 'string' ? filterDef.defaultOperator : undefined;
			const operators = typeof filterDef != 'string' ? filterDef.operators : undefined;

			return (
				<DockedWrapper key={headcell.id} className="MosaicDataTable-filter-row-docked">

					<Box
						key={headcell.id}
						sx={{
							width: '100%',
							margin: '3px',
							padding: '3px',
							borderRadius: '3px',
							backgroundColor: 'var(--mui-palette-background-paper)'
						}}>
						<ColumnFilter
							key={`columnFilter-${headcell.id}`}
							id={headcell.id}
							label={`Filter by ${typeof headcell.header === 'string' && headcell.header ? headcell.header : headcell.id}`}
							type={typeDef}
							selectOptions={selectOptions}
							options={operators}
							defaultOperator={defaultOperator}
							store={props.store}
							onChange={(columnFilter) => {

								if(!columnFilter){
									props.store.clear(headcell.id);
								}

								props.filterChanged(props.store.getSnapshot())
							}} />
					</Box>

				</DockedWrapper>)
        }
    }
}


interface ColumnFilterProps {
	id: string,
	label: string,
    type: ColumnDefFilter['type'],
    options?: ColumnDefFilter['operators'],
    onChange: (filter?: FilterValue | null) => void

    selectOptions?: Extract<ColumnDefFilter, { type: 'select' }>['selectOptions'],
    defaultOperator?: string,

	store: FilterRowStore
}
const ColumnFilter = (props: ColumnFilterProps) => {

	const filterValue = useRowFilter(props.store, props.id);

    const [lastOperator, setLastOperator] = useState<string>(filterValue?.operator ?? props.defaultOperator ?? props.options?.[0]?.value ?? '');
    
	useEffect(() => {
		if(!filterValue){
			return;
		}

		if(!filterValue.operator){
			return;
		}

		setLastOperator(filterValue.operator);
	}, [filterValue]);

    const onChange = useCallback((newValue: FilterValue) => {
        if(newValue?.value == null || newValue?.value == undefined || newValue.value === ''){
			props.store.clear(props.id);
            props.onChange(null);
        } else {
			props.store.setFilter(props.id, newValue);
            props.onChange(newValue);
        }

        setLastOperator(newValue.operator);
        
    }, [props.onChange]);

    return (<Stack direction="row" sx={{ alignItems: 'center' }}>

        {props.options && <ColumnDefFilterButtonOptions
            key={`column-def-filter-button-options-${props.type}`}
            value={lastOperator}
            defaultOperator={props.defaultOperator}
            operators={props.options}
            onChange={(newValue) => {
                onChange({
                    operator: newValue,
                    value: filterValue?.value,
                });
            }}
        />}

        <FreeInput
            key={`free-input-${props.type}`}
            type={props.type}
            label={props.label}
            value={filterValue?.value}
            selectOptions={props.selectOptions}
            onChange={(newValue) => {
                onChange({
                    operator: lastOperator,
                    value: newValue,
                });
            }}
        />
        
    </Stack>)
}

interface FreeInputProps {
    label: string;
    type: ColumnDefFilter['type'],
    value?: string | number;
    selectOptions?: Extract<ColumnDefFilter, { type: 'select' }>['selectOptions'];
    onChange: (value: string | number) => void;
}
const FreeInput = (props: FreeInputProps) => {

    const InputComp = filterInputMap[props.type];

    // One debounce for the component's lifetime, so a re-render can't leave an older pending change behind
    const onChangeRef = useRef(props.onChange);
    useEffect(() => {
        onChangeRef.current = props.onChange;
    }, [props.onChange]);
    const debounceOnChange = useMemo(() => debounce((value: string | number) => onChangeRef.current(value), 600), []);

    if (!InputComp) {
        console.log(`No input component for type ${props.type}`);
        return null;
    }

    return (
        <Box sx={{  
            width: '100%',
            padding: '0 5px'
         }} >

        <InputComp
            key={`input-${props.type}`}
            aria-label={props.label}
            selectOptions={props.selectOptions}
            value={props.value}
            onChange={(value: any) => {
                debounceOnChange(value.target.value);
            }}
        />
        </Box>
    );
};

export interface InputProps {
    value: any;
    onChange: (value: any) => void;
    'aria-label'?: string;
    selectOptions?: Extract<ColumnDefFilter, { type: 'select' }>['selectOptions'];
}
// props.onChange is debounced, so the input keeps what is being typed and
// only follows props.value when it changes from outside (ex: filter cleared)
const useInputValue = (props: InputProps) => {

    const [value, setValue] = useState<any>(props.value ?? '');
    const lastValueRef = useRef<any>(props.value ?? null);

    useEffect(() => {
        const externalValue = props.value ?? null;
        if (externalValue === lastValueRef.current) {
            return;
        }

        lastValueRef.current = externalValue;
        setValue(externalValue ?? '');
    }, [props.value]);

    const onChange = (inputValue: any, filterValue: any = inputValue) => {
        lastValueRef.current = filterValue === '' ? null : filterValue;
        setValue(inputValue);
        props.onChange({ target: { value: filterValue } });
    };

    return { value, onChange };
}

const TextInput = (props: InputProps) => {

    const { value, onChange } = useInputValue(props);

    return (<TextField variant="standard" fullWidth
        slotProps={{
            input: {
                disableUnderline: true,
            },
            htmlInput: { 'aria-label': props['aria-label'] }
        }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
    />)
}

const NumberInput = (props: InputProps) => {

    const { value, onChange } = useInputValue(props);

    return (<TextField type="number" variant="standard" fullWidth
        slotProps={{
            input: {
                disableUnderline: true,
            },
            htmlInput: { 'aria-label': props['aria-label'] }
        }}
        value={value}
        onChange={(event) => onChange(event.target.value, event.target.value === '' ? null : Number(event.target.value))}
    />)
}

const SelectInput = (props: InputProps) => {

    const { value, onChange } = useInputValue(props);

    return (<TextField variant="standard" fullWidth select
        slotProps={{
            input: {
                disableUnderline: true,
            },
            htmlInput: { 'aria-label': props['aria-label'] }
        }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
    >
        <MenuItem value={''} sx={{ height: '36px' }}></MenuItem>
        {(props.selectOptions ?? []).map((option) => (
            <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
        ))}
    </TextField>)
}

const booleanSelectOptions = [
    { value: 'true', label: 'True' },
    { value: 'false', label: 'False' },
];
const BooleanInput = (props: InputProps) => (<SelectInput {...props} selectOptions={booleanSelectOptions} />)


const PickerBase = (props: InputProps & {
    Picker: React.FC<any>;
    format: (value: any) => string;
    parse: (value: string) => any;
}) => {

    const {Picker} = props;


    const localizationContext = useLocalizationContext();
    
    if (!localizationContext) {
        console.warn('No LocalizationProvider found. DatePicker requires LocalizationProvider to function.');
        return null;
    }
    
    const parseValue = (value: any) => value ? props.parse(value) : null;

    // props.onChange is debounced, but the picker needs its value back immediately:
    // x-date-pickers v9 discards what is being typed when the controlled value doesn't follow onChange.
    const [value, setValue] = useState<any>(() => parseValue(props.value));
    const lastValueRef = useRef<string | null>(props.value ?? null);

    const onChange = useCallback((newValue: any | null) => {

        const formattedValue = newValue?.isValid() ? props.format(newValue) : null;

        lastValueRef.current = formattedValue;
        setValue(newValue);
        props.onChange({ target: { value: formattedValue } });
    }, [props.onChange]);

    // Follow changes made outside the picker (ex: filter cleared)
    useEffect(() => {
        const externalValue = props.value ?? null;
        if (externalValue === lastValueRef.current) {
            return;
        }

        lastValueRef.current = externalValue;
        setValue(parseValue(externalValue));
    }, [props.value]);

    return (<Box role="group" aria-label={props['aria-label']}><Picker value={value} onChange={onChange}
        slotProps={{
            textField: {
                variant: 'standard',
                // Styled instead of `disableUnderline`: the prop's location differs between x-date-pickers versions
                sx: {
                    '& .MuiInputBase-root, & .MuiPickersInputBase-root': {
                        '&::before, &::after': { display: 'none' }
                    }
                }
            },
            popper: {
                placement: "bottom-end",
                    popperOptions: {
                        modifiers: [
                              {
                                name: 'preventOverflow',
                                enabled: true,
                                options: {
                                  altAxis: true,
                                  altBoundary: false,
                                  tether: false,
                                  rootBoundary: 'viewport',
                                  padding: 0,
                                },
                              },
                        ]
                    }
            }
        }}
    /></Box>);

}

const DateInput = (props: InputProps) => {

    const localizationContext = useLocalizationContext();

    if (!localizationContext) {
        console.warn('No LocalizationProvider found. DatePicker requires LocalizationProvider to function.');
        return null;
    }

    const format = (value: any) => getDateAdapter(localizationContext).formatByString(value, 'YYYY-MM-DD');
    const parse = (value: string) => getDateAdapter(localizationContext).parse(props.value, 'YYYY-MM-DD') as any;
    return (<PickerBase {...props} format={format} parse={parse} Picker={DatePicker} />);
}

const TimeInput = (props: InputProps) => {

    const localizationContext = useLocalizationContext();
    
    const format = (value: any) => getDateAdapter(localizationContext).formatByString(value, 'HH:mm:ss.SSS');
    const parse = (value: string) => getDateAdapter(localizationContext).parse(props.value, 'HH:mm:ss.SSS') as any;
    return (<PickerBase {...props} format={format} parse={parse} Picker={TimePicker} />);
}


const DateTimeInput = (props: InputProps) => {

    const localizationContext = useLocalizationContext();
    
    const format = (value: any) => getDateAdapter(localizationContext).formatByString(value, 'YYYY-MM-DDTHH:mm:ss.SSS');
    const parse = (value: string) => getDateAdapter(localizationContext).parse(props.value, 'YYYY-MM-DDTHH:mm:ss.SSS') as any;
    return (<PickerBase {...props} format={format} parse={parse} Picker={DateTimePicker} />);
}

interface ColumnDefFilterButtonProps {
    value: any;
    onChange: (value: any) => void;
    operators: ColumnDefFilter['operators'];
    defaultOperator?: string;
}
const ColumnDefFilterButtonOptions = (props: ColumnDefFilterButtonProps) => {

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const memoizedDebounce = useMemo(() => debounce((value: string) => props.onChange(value), 0), [props.onChange]);

    const optionSelected = useCallback((option: { value: string, label: string }) => {
        handleClose();
        memoizedDebounce(option.value);
    }, [props.onChange]);

    return (<>
        <IconButton aria-label="Filter operator" aria-haspopup="menu" aria-expanded={open} size="small" onClick={handleClick}>
            <MoreVertIcon fontSize="inherit" />
        </IconButton>

        <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
        >
            {props.operators!.map((option, index) => (
                <MenuItem key={index} value={option.value} onClick={() => optionSelected(option)}>
                    <ListItemIcon>
                        {option.value == props.value && <CheckIcon fontSize="small" />}
                    </ListItemIcon>
                    <ListItemText>{option.label}</ListItemText>
                </MenuItem>
            ))}
        </Menu>
    </>)
}

export const DockedWrapper: typeof DockedDiv = styled(DockedDiv)(({ theme }) => ({
    backgroundColor: 'var(--_mdt-extra-row)',
}));

let filterInputMap: Partial<Record<ColumnDefFilter['type'], React.FC<any>>> = {
    'string': TextInput,
    'select': SelectInput,
    'number': NumberInput,
    'boolean': BooleanInput,
    'date': DateInput,
    'time': TimeInput,
    'datetime': DateTimeInput
}
