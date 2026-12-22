create table public.repuestos (
  id bigint generated always as identity primary key,
  referencia text not null unique,
  nombre text not null,
  categoria text not null,
  descripcion text not null default '',
  precio integer not null check (precio >= 0),
  stock integer not null default 0 check (stock >= 0)
);

-- Lectura pública; no hay políticas de insert/update/delete
alter table public.repuestos enable row level security;
create policy "lectura publica" on public.repuestos for select to anon using (true);
grant select on public.repuestos to anon;

-- Única forma de cambiar el stock. p_cantidad: positivo = entrada, negativo = salida
create function public.ajustar_stock(p_id bigint, p_cantidad integer)
returns public.repuestos
language plpgsql security definer set search_path = ''
as $$
declare r public.repuestos;
begin
  update public.repuestos set stock = stock + p_cantidad
  where id = p_id and stock + p_cantidad >= 0
  returning * into r;
  if not found then
    raise exception 'Stock insuficiente';
  end if;
  return r;
end;
$$;
grant execute on function public.ajustar_stock(bigint, integer) to anon;

insert into public.repuestos (referencia, nombre, categoria, descripcion, precio, stock) values
('COR-001','Correa de transmisión B-85','Correas','Para lavadora extractora de 30 kg',68000,14),
('COR-002','Correa de tambor para secadora','Correas','Secadora industrial de 25 kg',92000,3),
('ROD-001','Rodamiento 6312-2RS','Rodamientos','Eje principal de lavadora',145000,8),
('ROD-002','Rodamiento 6206-2RS','Rodamientos','Eje de ventilador de secadora',38000,22),
('VAL-001','Electroválvula de agua 3/4"','Válvulas','Entrada de agua, 220 V',185000,11),
('VAL-002','Válvula de desagüe 3"','Válvulas','Desagüe motorizado',420000,2),
('VAL-003','Válvula de vapor 1/2"','Válvulas','Para rodillo de planchado',365000,0),
('BOM-001','Bomba dosificadora de detergente','Bombas','Dosificación peristáltica',310000,6),
('BOM-002','Bomba de desagüe 220 V','Bombas','Lavadoras de baja capacidad',198000,9),
('ELE-001','Resistencia de calentamiento 6 kW','Eléctricos','Calentamiento de agua',275000,5),
('ELE-002','Contactor 3P 32 A','Eléctricos','Bobina de 220 V',125000,17),
('SEN-001','Sensor de temperatura PT100','Sensores','Lavadoras y secadoras',89000,12),
('SEN-002','Presostato de nivel de agua','Sensores','Control de nivel',134000,4),
('EMP-001','Empaque de puerta 30 kg','Empaques','Sello de puerta de lavadora',240000,7),
('EMP-002','Sello mecánico de eje','Empaques','Evita fugas en el eje',115000,0);
