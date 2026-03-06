// Mock data for development — will be replaced by API calls

export const devices = [
    {
        id: 'dev-001',
        name: 'Router-Core-MDO',
        ip: '10.255.255.1',
        port: 8728,
        model: 'CCR2116-12G-4S+',
        routerOS: '7.14.3',
        status: 'online',
        uptime: '85d 14h 22m',
        group: 'Core',
        lastBackup: '2026-03-05T02:00:00',
        lastChange: '2026-03-05T09:45:00',
        totalSnapshots: 245,
    },
    {
        id: 'dev-002',
        name: 'Gateway-ISP-Utama',
        ip: '10.255.255.2',
        port: 8728,
        model: 'CCR1036-8G-2S+',
        routerOS: '7.12.1',
        status: 'online',
        uptime: '112d 5h 10m',
        group: 'Gateway',
        lastBackup: '2026-03-05T02:00:00',
        lastChange: '2026-03-04T15:30:00',
        totalSnapshots: 180,
    },
    {
        id: 'dev-003',
        name: 'Dist-Likupang',
        ip: '10.10.10.1',
        port: 8728,
        model: 'RB1100AHx4',
        routerOS: '6.49.10',
        status: 'online',
        uptime: '45d 2h 15m',
        group: 'Distribution',
        lastBackup: '2026-03-05T02:00:00',
        lastChange: '2026-03-05T10:15:00',
        totalSnapshots: 112,
    },
    {
        id: 'dev-004',
        name: 'Client-Kost-Kuning',
        ip: '10.20.30.1',
        port: 8728,
        model: 'RB750Gr3',
        routerOS: '7.13.5',
        status: 'offline',
        uptime: '0d 0h 0m',
        group: 'Client',
        lastBackup: '2026-03-04T02:00:00',
        lastChange: '2026-03-03T18:20:00',
        totalSnapshots: 45,
    },
    {
        id: 'dev-005',
        name: 'AP-Server',
        ip: '10.100.100.10',
        port: 8728,
        model: 'hAP ac²',
        routerOS: '7.12.1',
        status: 'online',
        uptime: '30d 11h 5m',
        group: 'Access Point',
        lastBackup: '2026-03-05T02:00:00',
        lastChange: '2026-02-28T09:00:00',
        totalSnapshots: 28,
    },
];

export const snapshots = [
    {
        id: 'snap-245',
        deviceId: 'dev-001',
        timestamp: '2026-03-05T09:45:00',
        trigger: 'syslog',
        hash: 'b7f8c9d2',
        user: 'admin_jkt',
        changeCount: 3,
        config: `# 2026-03-05 09:45:00 by RouterOS 7.14.3
# model = CCR2116-12G-4S+
/interface bridge
add name=loopback0
add name=bridge-vlan
/interface ethernet
set [ find default-name=ether1 ] comment="TO-GATEWAY"
set [ find default-name=ether2 ] comment="TO-DIST-LIKUPANG"
/ip address
add address=10.255.255.1/32 interface=loopback0 network=10.255.255.1
add address=172.16.1.2/30 interface=ether1 network=172.16.1.0
add address=172.16.2.1/30 interface=ether2 network=172.16.2.0
/ip firewall filter
add action=accept chain=input connection-state=established,related comment="Accept established/related"
add action=drop chain=input src-address=114.114.114.0/24 comment="BLOCK SPAMMER (New Rule)"
add action=accept chain=input protocol=icmp comment="Allow ICMP ping"
add action=accept chain=input protocol=tcp dst-port=22,8291 src-address-list=NOC_IPs comment="Allow Mgmt"
add action=drop chain=input comment="Drop All Other Input"
/routing ospf instance
add name=default router-id=10.255.255.1
/system identity
set name=Router-Core-MDO`,
    },
    {
        id: 'snap-244',
        deviceId: 'dev-001',
        timestamp: '2026-03-05T02:00:00',
        trigger: 'scheduled',
        hash: 'a1b2c3d4',
        user: 'scheduler',
        changeCount: 0,
        config: `# 2026-03-05 02:00:00 by RouterOS 7.14.3
# model = CCR2116-12G-4S+
/interface bridge
add name=loopback0
add name=bridge-vlan
/interface ethernet
set [ find default-name=ether1 ] comment="TO-GATEWAY"
set [ find default-name=ether2 ] comment="TO-DISK-LIKUPANG"
/ip address
add address=10.255.255.1/32 interface=loopback0 network=10.255.255.1
add address=172.16.1.2/30 interface=ether1 network=172.16.1.0
add address=172.16.2.1/30 interface=ether2 network=172.16.2.0
/ip firewall filter
add action=accept chain=input connection-state=established,related comment="Accept established/related"
add action=accept chain=input protocol=icmp comment="Allow ICMP ping"
add action=accept chain=input protocol=tcp dst-port=22,8291 src-address-list=NOC_IPs comment="Allow Mgmt"
add action=drop chain=input comment="Drop All Other Input"
/routing ospf instance
add name=default router-id=10.255.255.1
/system identity
set name=Router-Core-MDO`,
    },
    {
        id: 'snap-112',
        deviceId: 'dev-003',
        timestamp: '2026-03-05T10:15:00',
        trigger: 'syslog',
        hash: 'f5e4d3c2',
        user: 'teknisi_bdg',
        changeCount: 2,
        config: `# 2026-03-05 10:15:00 by RouterOS 6.49.10
# model = RB1100AHx4
/interface pppoe-server server
add default-profile=profile_10M interface=ether3 service-name=pppoe-clients
/ppp secret
add name=client_001 password=rahasia profile=profile_20M service=pppoe
add name=client_002 password=rahasia profile=profile_10M service=pppoe
/queue simple
add name="Limit Warnet" target=10.20.30.0/24 max-limit=50M/50M
/system identity
set name=Dist-Likupang`,
    },
    {
        id: 'snap-111',
        deviceId: 'dev-003',
        timestamp: '2026-03-05T02:00:00',
        trigger: 'scheduled',
        hash: 'a9b8c7d6',
        user: 'scheduler',
        changeCount: 0,
        config: `# 2026-03-05 02:00:00 by RouterOS 6.49.10
# model = RB1100AHx4
/interface pppoe-server server
add default-profile=profile_10M interface=ether3 service-name=pppoe-clients
/ppp secret
add name=client_001 password=rahasia profile=profile_10M service=pppoe
add name=client_002 password=rahasia profile=profile_10M service=pppoe
/queue simple
add name="Limit Warnet" target=10.20.30.0/24 max-limit=100M/100M
/system identity
set name=Dist-Likupang`,
    }
];

export const recentChanges = [
    {
        id: 'chg-101',
        deviceId: 'dev-001',
        deviceName: 'Router-Core-MDO',
        timestamp: '2026-03-05T09:45:00',
        user: 'admin_jkt',
        category: 'Firewall',
        summary: 'Added drop rule for spammer IP block 114.114.114.0/24',
        summaryId: 'Menambahkan rule drop untuk blokir IP spammer 114.114.114.0/24',
        impact: 'medium',
        snapshotOld: 'snap-244',
        snapshotNew: 'snap-245',
        added: 1,
        removed: 0,
        modified: 0,
    },
    {
        id: 'chg-102',
        deviceId: 'dev-003',
        deviceName: 'Dist-Likupang',
        timestamp: '2026-03-05T10:15:00',
        user: 'teknisi_bdg',
        category: 'Queue',
        summary: 'Decreased bandwidth simple queue "Limit Warnet" from 100M to 50M',
        summaryId: 'Menurunkan limit bandwidth simple queue "Limit Warnet" dari 100M ke 50M',
        impact: 'high',
        snapshotOld: 'snap-111',
        snapshotNew: 'snap-112',
        added: 0,
        removed: 0,
        modified: 1,
    },
    {
        id: 'chg-103',
        deviceId: 'dev-003',
        deviceName: 'Dist-Likupang',
        timestamp: '2026-03-05T10:10:00',
        user: 'teknisi_bdg',
        category: 'PPP',
        summary: 'Upgraded PPPoE profile for "client_001" to 20M',
        summaryId: 'Upgrade profil PPPoE untuk "client_001" menjadi 20M',
        impact: 'low',
        snapshotOld: 'snap-111',
        snapshotNew: 'snap-112',
        added: 0,
        removed: 0,
        modified: 1,
    },
    {
        id: 'chg-104',
        deviceId: 'dev-002',
        deviceName: 'Gateway-ISP-Utama',
        timestamp: '2026-03-04T15:30:00',
        user: 'noc_admin',
        category: 'BGP',
        summary: 'Added new BGP peer to Telkom',
        summaryId: 'Menambahkan BGP peer baru ke Telkom',
        impact: 'critical',
        snapshotOld: null,
        snapshotNew: null,
        added: 10,
        removed: 0,
        modified: 2,
    },
    {
        id: 'chg-105',
        deviceId: 'dev-004',
        deviceName: 'Client-Kost-Kuning',
        timestamp: '2026-03-03T18:20:00',
        user: 'support_tier1',
        category: 'Interface',
        summary: 'Disabled ether3 (port rusak)',
        summaryId: 'Mendisable ether3 (port rusak)',
        impact: 'medium',
        snapshotOld: null,
        snapshotNew: null,
        added: 0,
        removed: 0,
        modified: 1,
    },
];

export const alertHistory = [
    {
        id: 'a1',
        timestamp: new Date().toISOString(),
        deviceName: 'Router-Core-MDO',
        message: 'Info: Firewall rule added [Drop 114.114.114.0/24]',
        channel: 'Telegram NOC',
        status: 'sent'
    },
    {
        id: 'a2',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        deviceName: 'Dist-Likupang',
        message: 'Warning: Bandwidth limit changed for Warnet [100M -> 50M]',
        channel: 'Email NOC',
        status: 'sent'
    },
    {
        id: 'a3',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        deviceName: 'Client-Kost-Kuning',
        message: 'Critical: Device Offline for more than 10 minutes',
        channel: 'Telegram Support',
        status: 'sent'
    }
];

export const alertRules = [
    {
        id: 'rule-001',
        name: 'Critical Infrastructure Changes',
        nameId: 'Perubahan Infrastruktur Kritis (Core/Gateway)',
        trigger: 'Device Group IN (Core, Gateway) AND Impact = Critical',
        channels: ['Telegram', 'Email'],
        active: true,
    },
    {
        id: 'rule-002',
        name: 'Bandwidth Limit Adjustments',
        nameId: 'Penyesuaian Limit Bandwidth',
        trigger: 'Category = Queue',
        channels: ['Telegram'],
        active: true,
    },
    {
        id: 'rule-003',
        name: 'Device Offline Alerts',
        nameId: 'Peringatan Perangkat Mati (Offline)',
        trigger: 'Status = Offline Duration > 5m',
        channels: ['Email', 'Telegram'],
        active: true,
    },
];

export const notificationChannels = [
    {
        id: 'ch-001',
        type: 'telegram',
        label: 'Telegram Grup NOC',
        detail: 'Bot: @ncm_isp_bot (Grup: NOC Alert Server)',
        status: 'connected',
    },
    {
        id: 'ch-002',
        type: 'email',
        label: 'Email Admin Tim',
        detail: 'noc@isp-maju-bersama.net.id',
        status: 'connected',
    },
    {
        id: 'ch-003',
        type: 'webhook',
        label: 'Webhook Discord NOC',
        detail: 'https://discord.com/api/webhooks/...',
        status: 'failed',
    },
];

// Generate heatmap data for the last 90 days
export const heatmapData = Array.from({ length: 90 }, (_, i) => {
    const date = new Date('2026-03-05');
    date.setDate(date.getDate() - (89 - i));
    return {
        date: date.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 8) + (Math.random() > 0.8 ? 5 : 0),
    };
});
