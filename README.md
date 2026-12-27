# RioAlerta

PWA comunitario para alertar rapidamente sobre riscos de rios e enchentes em varias cidades.

## MVP

- Selecionar diferentes cidades
- Consultar referências comunitárias de bairros próximos à orla do Guaíba em Porto Alegre
- Ver alertas em um mapa
- Relatar risco imediato, agua subindo, rua alagada ou area segura
- Usar a localizacao do navegador
- Compartilhar alertas no dispositivo
- Instalar como aplicativo web
- Alternar entre diferentes estados da cidade

## Aviso

Os relatos sao comunitarios e ficam inicialmente armazenados no navegador. Esta versao nao envia dados a uma central nem substitui a Defesa Civil, Corpo de Bombeiros ou avisos oficiais.

## Executar

Nao ha dependencias externas no projeto principal.

```bash
python3 -m http.server 4173
```

Abra `http://localhost:4173`. Para recursos de localizacao e instalacao PWA, use localhost ou HTTPS.
PWA comunitario para alertas rapidos de enchentes e subida de rios
