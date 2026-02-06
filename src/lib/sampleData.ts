import { CategoryRule } from '../types/finance';
import { parseOfxTransactions } from './fileProcessing';

export const sampleOfxContent = `OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
  <BANKMSGSRSV1>
    <STMTTRNRS>
      <STMTRS>
        <BANKACCTFROM>
          <BANKID>0001
          <ACCTID>445566-8
          <ACCTTYPE>CHECKING
        </BANKACCTFROM>
        <BANKTRANLIST>
          <STMTTRN>
            <TRNTYPE>DEBIT
            <DTPOSTED>20260103120000[-3:BRT]
            <TRNAMT>-324.90
            <FITID>20260103-001
            <NAME>SUPERMERCADO AURORA
            <MEMO>SUPERMERCADO AURORA
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>PAYMENT
            <DTPOSTED>20260105120000[-3:BRT]
            <TRNAMT>-189.00
            <FITID>20260105-002
            <NAME>CLOUD METRICS
            <MEMO>ASSINATURA CLOUD METRICS
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>CREDIT
            <DTPOSTED>20260108120000[-3:BRT]
            <TRNAMT>5200.00
            <FITID>20260108-003
            <NAME>CLIENTE ATLAS
            <MEMO>RECEBIMENTO CLIENTE ATLAS
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>FEE
            <DTPOSTED>20260111120000[-3:BRT]
            <TRNAMT>-642.35
            <FITID>20260111-004
            <NAME>ENERGIA ESCRITORIO
            <MEMO>ENERGIA ESCRITORIO
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>TRANSFER
            <DTPOSTED>20260114120000[-3:BRT]
            <TRNAMT>-258.40
            <FITID>20260114-005
            <NAME>TRANSPORTE EQUIPE
            <MEMO>TRANSPORTE EQUIPE
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>CREDIT
            <DTPOSTED>20260118120000[-3:BRT]
            <TRNAMT>980.00
            <FITID>20260118-006
            <NAME>REEMBOLSO VIAGEM
            <MEMO>REEMBOLSO VIAGEM
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>DEBIT
            <DTPOSTED>20260120120000[-3:BRT]
            <TRNAMT>-1430.00
            <FITID>20260120-007
            <NAME>MARKETING PERFORMANCE
            <MEMO>MARKETING PERFORMANCE
          </STMTTRN>
          <STMTTRN>
            <TRNTYPE>TRANSFER
            <DTPOSTED>20260122120000[-3:BRT]
            <TRNAMT>-1200.00
            <FITID>20260122-008
            <NAME>CONSULTORIA FINANCEIRA
            <MEMO>CONSULTORIA FINANCEIRA
          </STMTTRN>
        </BANKTRANLIST>
      </STMTRS>
    </STMTTRNRS>
  </BANKMSGSRSV1>
</OFX>`;

export const sampleOfxTransactions = parseOfxTransactions(sampleOfxContent);

export const sampleRules: CategoryRule[] = [
  {
    id: 'rule-001',
    pattern: 'SUPERMERCADO|PADARIA',
    category: 'Alimentacao',
    confidence: 0.86,
    matches: 128,
    active: true,
  },
  {
    id: 'rule-002',
    pattern: 'GOOGLE|AWS|CLOUD',
    category: 'Software',
    confidence: 0.78,
    matches: 54,
    active: true,
  },
  {
    id: 'rule-003',
    pattern: 'UBER|99POP|TRANSPORTE',
    category: 'Operacional',
    confidence: 0.72,
    matches: 33,
    active: false,
  },
];

export const monthlyCashFlow = [
  { day: '01', credit: 4200, debit: 980 },
  { day: '02', credit: 3100, debit: 1240 },
  { day: '03', credit: 5200, debit: 860 },
  { day: '04', credit: 2800, debit: 1340 },
  { day: '05', credit: 6100, debit: 920 },
  { day: '06', credit: 3900, debit: 1620 },
  { day: '07', credit: 4600, debit: 1180 },
  { day: '08', credit: 5400, debit: 1040 },
  { day: '09', credit: 3200, debit: 1480 },
  { day: '10', credit: 6900, debit: 1260 },
  { day: '11', credit: 4100, debit: 1320 },
  { day: '12', credit: 5600, debit: 1100 },
  { day: '13', credit: 3700, debit: 980 },
  { day: '14', credit: 4800, debit: 1540 },
  { day: '15', credit: 7200, debit: 1300 },
  { day: '16', credit: 3300, debit: 1600 },
  { day: '17', credit: 5900, debit: 1240 },
  { day: '18', credit: 4300, debit: 1460 },
  { day: '19', credit: 5200, debit: 1080 },
  { day: '20', credit: 6800, debit: 1700 },
  { day: '21', credit: 3600, debit: 1180 },
  { day: '22', credit: 6100, debit: 1360 },
  { day: '23', credit: 4500, debit: 980 },
  { day: '24', credit: 5700, debit: 1420 },
  { day: '25', credit: 7400, debit: 1500 },
  { day: '26', credit: 4000, debit: 1220 },
  { day: '27', credit: 6200, debit: 1660 },
  { day: '28', credit: 4700, debit: 1040 },
  { day: '29', credit: 5300, debit: 1380 },
  { day: '30', credit: 6600, debit: 1200 },
];

export const categorySpend = [
  { label: 'Alimentacao', value: 2100 },
  { label: 'Software', value: 1320 },
  { label: 'Marketing', value: 980 },
  { label: 'Operacional', value: 760 },
  { label: 'Infraestrutura', value: 640 },
];
