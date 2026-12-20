const command = (command, description) => ({ command, description });

const concept = (brief, detail, commands, commandNote, lessonId) => ({
  brief,
  detail,
  commands,
  commandNote,
  lessonId,
});

const commands = {
  router: [
    command("show ip route", "Inspect IPv4 routes and the selected next hop."),
    command("show ip interface brief", "Check interface addresses and status."),
  ],
  switch: [
    command("show mac address-table", "Inspect learned MAC addresses and VLANs."),
    command("show vlan brief", "Verify VLANs configured on a Catalyst switch."),
  ],
  interface: [
    command("show interfaces <interface>", "Inspect link state, counters, speed, and duplex."),
    command("show interfaces counters errors", "Check interface error counters on supported switches."),
  ],
  ipv4: [
    command("show ip interface brief", "Review IPv4 addresses and interface state."),
    command("show ip route", "Review the IPv4 routing table."),
  ],
  ipv6: [
    command("show ipv6 interface brief", "Review IPv6 addresses and interface state."),
    command("show ipv6 route", "Review the IPv6 routing table."),
  ],
  discovery: [
    command("show cdp neighbors detail", "View directly connected Cisco devices."),
    command("show lldp neighbors detail", "View neighbors discovered with LLDP."),
  ],
  hostNetwork: [
    command("ipconfig /all", "Windows: display addresses, gateway, and DNS settings."),
    command("ip addr && ip route", "Linux: display interface addresses and routes."),
  ],
  wirelessClient: [
    command("netsh wlan show interfaces", "Windows: inspect the connected Wi-Fi interface."),
    command("nmcli device wifi list", "Linux with NetworkManager: list nearby Wi-Fi networks."),
  ],
  vrf: [
    command("show vrf", "Display VRFs on platforms that support this command."),
    command("show ip route vrf <name>", "Inspect the IPv4 routes in a named VRF."),
  ],
  mac: [
    command("show mac address-table", "Inspect learned MAC addresses."),
    command("show mac address-table dynamic", "Inspect dynamically learned MAC entries."),
  ],
};

export const networkFundamentalsDetails = {
  "network-components": {
    overview:
      "Network components are endpoints, infrastructure devices, and the media that carries traffic. Their roles determine how frames and packets move through a network.",
    concepts: {
      Routers: concept(
        "Connect separate IP networks and forward packets using routing information.",
        "A router examines the destination IP address, chooses a route from its routing table, and forwards the packet to the next hop or outgoing interface. Routers commonly act as LAN gateways and connect sites or networks.",
        commands.router,
        undefined,
        "router"
      ),
      "Layer 2 and Layer 3 Switches": concept(
        "Layer 2 switches forward Ethernet frames; Layer 3 switches can also route IP packets.",
        "A Layer 2 switch learns source MAC addresses and forwards frames within VLANs. A Layer 3 switch adds routing between IP networks or VLANs, often at campus access or distribution layers.",
        commands.switch,
        undefined,
        "switch"
      ),
      "Next-generation Firewalls and IPS": concept(
        "Inspect and control traffic using security policy; an IPS also detects and blocks suspicious activity.",
        "Next-generation firewalls can combine stateful filtering with application-aware controls. An intrusion prevention system analyzes traffic for known or suspicious patterns and applies configured prevention actions.",
        [
          command("show access-lists", "Review ACLs on Cisco IOS/IOS XE devices; firewall policy commands vary by vendor."),
          command("show logging", "Review available device security and system messages."),
        ],
        "Firewall and IPS policy commands vary by platform; use the vendor's management interface and documentation."
      ),
      "Access Points": concept(
        "Bridge wireless clients onto a wired LAN and provide Wi-Fi radio coverage.",
        "An access point advertises one or more SSIDs, handles 802.11 client association, and forwards client traffic into the wired network. In controller-based designs, a wireless LAN controller manages AP configuration and policy.",
        [
          command("show ap summary", "On supported Cisco wireless controllers, list joined access points."),
          command("show wireless client summary", "On supported Catalyst controllers, inspect associated wireless clients."),
        ],
        "Wireless controller commands differ between AireOS and Catalyst 9800 platforms."
      ),
      Controllers: concept(
        "Centrally manage access points, WLAN policy, and wireless client services.",
        "A wireless LAN controller coordinates AP configuration, SSIDs, security, roaming, and client policy. Controller-based management centralizes operations, while autonomous APs manage more locally.",
        [
          command("show wireless summary", "On supported Catalyst 9800 controllers, display wireless subsystem status."),
          command("show ap summary", "List APs joined to supported Cisco controllers."),
        ],
        "Commands are controller-platform specific; verify syntax for the installed controller release."
      ),
      Endpoints: concept(
        "Devices at the edge of a network that originate or consume network traffic.",
        "Endpoints include laptops, phones, printers, cameras, and IoT devices. They need working interface, IP address, default gateway, and name-resolution settings to communicate.",
        commands.hostNetwork
      ),
      Servers: concept(
        "Provide shared applications, data, and network services to clients.",
        "Servers may provide DNS, DHCP, file, web, authentication, or application services. They can be physical or virtual and are normally placed in secured, managed network segments.",
        [
          command("ipconfig /all", "Windows Server: inspect addresses, gateway, and DNS settings."),
          command("ip addr && ip route", "Linux: inspect interface addresses and routes."),
        ]
      ),
      "Power over Ethernet (PoE)": concept(
        "Deliver electrical power and Ethernet data over the same twisted-pair cable.",
        "A PoE-capable switch port supplies power to a powered device such as an AP, IP phone, or camera. Available power depends on the switch budget, port standard, cable, and connected device.",
        [
          command("show power inline", "Review PoE status and power allocation on supported Cisco switches."),
          command("show power inline <interface>", "Inspect PoE status for a particular switch port."),
        ],
        "PoE command availability and output vary by switch model."
      ),
    },
  },
  "network-topologies": {
    overview:
      "Topology describes how network devices and links are arranged. Physical topology shows cabling; logical topology shows how traffic and network roles are organized.",
    concepts: {
      "Two-tier Architecture": concept(
        "Combines the campus access and distribution/core roles into two network layers.",
        "A two-tier or collapsed-core design is common in smaller campuses. Access switches connect endpoints, while a combined distribution/core layer aggregates access and provides Layer 3 services.",
        commands.discovery
      ),
      "Three-tier Architecture": concept(
        "Separates a campus into access, distribution, and core layers.",
        "The access layer connects users and devices, the distribution layer applies policy and aggregates access, and the core layer provides fast resilient transport between distribution blocks.",
        commands.discovery
      ),
      "Spine-leaf Architecture": concept(
        "Uses leaf switches for endpoints and spine switches for predictable, redundant fabric paths.",
        "Each leaf connects to every spine, creating multiple equal-cost paths through the fabric. This topology is common in data centers and supports scalable east-west traffic.",
        commands.discovery
      ),
      WAN: concept(
        "Connects geographically separated sites over provider or organization-managed links.",
        "A WAN uses technologies such as leased circuits, broadband, cellular, or VPN overlays to carry traffic between branches, data centers, and cloud services.",
        [
          command("show ip route", "Inspect routes toward remote networks."),
          command("show interfaces <interface>", "Check the state and counters of a WAN-facing interface."),
        ]
      ),
      SOHO: concept(
        "A small-office/home-office network combines a few local devices with Internet access.",
        "SOHO designs commonly use an integrated wireless router for LAN switching, Wi-Fi, routing, DHCP, and basic firewalling. Simplicity is balanced against limited scale and redundancy.",
        [
          command("show ip interface brief", "On Cisco IOS/IOS XE routers, inspect interface status and addresses."),
          command("show ip route", "Inspect routes on supported Cisco routers."),
        ]
      ),
      "On-premises and Cloud": concept(
        "On-premises services run in locally managed infrastructure; cloud services run on provider infrastructure.",
        "Organizations often connect on-premises networks to public or private cloud networks using VPNs or dedicated links. Addressing, routing, security policy, and service ownership must be planned across both environments.",
        [
          command("show ip route", "Inspect local routes toward a cloud or VPN connection."),
          command("show interfaces <interface>", "Check the local link used for cloud connectivity."),
        ]
      ),
    },
  },
  cabling: {
    overview:
      "Physical interfaces and media define how devices connect and the distance, bandwidth, and environmental limits of each link.",
    concepts: {
      "Single-mode Fiber": concept(
        "Fiber that carries light through a small core, typically used for longer-distance links.",
        "Single-mode fiber supports long campus, metro, and provider links when paired with compatible optics. The transceiver wavelength, connector, fiber type, and link budget must match at both ends.",
        [
          command("show interfaces transceiver detail", "Inspect optical transceiver information on supported Cisco platforms."),
          command("show interfaces <interface>", "Check optical link state and interface counters."),
        ],
        "Transceiver diagnostic commands depend on the platform and installed optics."
      ),
      "Multimode Fiber": concept(
        "Fiber with a larger core that carries multiple light paths and is generally used for shorter links.",
        "Multimode fiber is common inside buildings and data centers. Reach depends on the fiber grade, data rate, and matched multimode transceivers at both ends.",
        [
          command("show interfaces transceiver detail", "Inspect optical transceiver information on supported Cisco platforms."),
          command("show interfaces <interface>", "Check link state and interface counters."),
        ],
        "Use compatible optics and verify the supported reach for the exact fiber and transceiver."
      ),
      "Copper Cables": concept(
        "Twisted-pair copper carries Ethernet signals over short runs, commonly to endpoint access ports.",
        "Copper Ethernet cabling is subject to cable category, length, termination, interference, and pair integrity. Damaged or incorrectly terminated cables can cause link failures or errors.",
        [
          command("show interfaces <interface>", "Inspect link state, negotiated speed, duplex, and errors."),
          command("show interfaces status", "Review port status and media on supported Catalyst switches."),
        ]
      ),
      "Ethernet Shared Media": concept(
        "A shared Ethernet segment lets multiple devices contend for the same transmission medium.",
        "Legacy shared half-duplex Ethernet used collision detection and a shared collision domain. Modern switched full-duplex links avoid this shared-medium behavior.",
        [
          command("show interfaces <interface>", "Review duplex and collision counters where supported."),
          command("show interfaces counters errors", "Inspect errors on supported switching platforms."),
        ]
      ),
      "Point-to-point Connections": concept(
        "A dedicated link directly connects two network endpoints.",
        "Point-to-point links simplify ownership and forwarding compared with shared segments. They are used for router links, WAN circuits, and switch uplinks.",
        [
          command("show interfaces <interface>", "Verify operational state, speed, duplex, and errors."),
          command("show cdp neighbors detail", "Confirm a directly connected Cisco neighbor when CDP is enabled."),
        ]
      ),
    },
  },
  "interface-issues": {
    overview:
      "Interface problems can result from media faults, configuration mismatches, congestion, or physical-layer errors.",
    concepts: {
      Collisions: concept(
        "Ethernet collisions occur when devices transmit simultaneously on a shared half-duplex segment.",
        "Collisions are expected only in legacy shared half-duplex Ethernet. On modern full-duplex switched links, collision counters should not continually increase; rising counts can indicate a duplex or physical issue.",
        commands.interface
      ),
      "Interface Errors": concept(
        "Error counters record problems such as CRC, frame, input, or output errors.",
        "Check whether counters are increasing over time and compare both ends of a link. CRC errors often point to cabling, interference, optics, or a faulty interface rather than an IP-layer issue.",
        commands.interface
      ),
      "Duplex Mismatch": concept(
        "A duplex mismatch occurs when the two ends of an Ethernet link use different duplex settings.",
        "One end may operate full duplex while the other uses half duplex, causing poor throughput, late collisions, and errors. Use matching settings or reliable auto-negotiation on both ends.",
        commands.interface
      ),
      "Speed Mismatch": concept(
        "A speed mismatch occurs when connected interfaces do not negotiate or use compatible link speeds.",
        "A mismatch may prevent the link from coming up or cause a lower-than-expected rate. Check both device settings, transceiver support, and cable capability before changing configuration.",
        commands.interface
      ),
    },
  },
  "tcp-udp": {
    overview:
      "TCP and UDP are transport-layer protocols that use port numbers to deliver application traffic between processes.",
    concepts: {
      TCP: concept(
        "A connection-oriented transport that provides ordered, reliable byte-stream delivery.",
        "TCP establishes a connection, acknowledges received data, retransmits missing segments, and performs flow and congestion control. Applications commonly use it when reliable ordered delivery is required.",
        [
          command("netstat -ano", "Windows: list TCP connections and owning process IDs."),
          command("ss -tn", "Linux: list TCP sockets."),
        ],
        "These are endpoint operating-system commands, not Cisco IOS commands."
      ),
      UDP: concept(
        "A connectionless transport that sends datagrams without built-in delivery guarantees.",
        "UDP has lower protocol overhead than TCP and does not provide retransmission or ordering. Applications such as DNS, voice, and some streaming or control protocols handle loss and timing at their own layer.",
        [
          command("netstat -ano", "Windows: inspect UDP endpoints and process IDs."),
          command("ss -un", "Linux: list UDP sockets."),
        ],
        "These are endpoint operating-system commands, not Cisco IOS commands."
      ),
      "Connection-oriented vs Connectionless": concept(
        "Connection-oriented transports establish state; connectionless transports send independent datagrams.",
        "TCP maintains connection state and supports reliable ordered delivery. UDP does not establish a transport connection and leaves reliability, if needed, to the application.",
        [
          command("netstat -ano", "Windows: inspect active TCP connections and UDP endpoints."),
          command("ss -tuna", "Linux: inspect TCP and UDP sockets."),
        ],
        "These are endpoint operating-system commands; packet captures can show transport behavior on other platforms."
      ),
    },
  },
  ipv4: {
    overview:
      "IPv4 uses 32-bit addresses and prefix lengths to identify networks and hosts and to guide packet forwarding.",
    concepts: {
      "IPv4 Address Structure": concept(
        "An IPv4 address is a 32-bit value written as four decimal octets.",
        "A subnet prefix divides the address into network and host portions. The prefix length determines the subnet size and which destinations are local versus routed.",
        commands.ipv4
      ),
      "Subnet Masks": concept(
        "A subnet mask identifies which IPv4 address bits represent the network prefix.",
        "The mask is contiguous: network bits are set to one and host bits to zero. A host uses its address and mask to determine whether a destination is local or must be sent to a gateway.",
        commands.ipv4
      ),
      "CIDR Notation": concept(
        "CIDR writes an IPv4 network and prefix length, such as 192.0.2.0/24.",
        "Classless Inter-Domain Routing supports flexible prefix sizes rather than fixed address classes. Prefix length is used for subnet calculations and longest-prefix route selection.",
        commands.ipv4
      ),
      Subnetting: concept(
        "Subnetting divides an address block into smaller networks with independent prefixes.",
        "A subnet plan allocates enough host addresses for each segment while reserving network and broadcast addresses where applicable. Plan gateways and growth before assigning subnets.",
        commands.ipv4
      ),
      "Network and Broadcast Addresses": concept(
        "The network address identifies an IPv4 subnet; the broadcast address targets all hosts on that subnet.",
        "For a conventional IPv4 subnet, the all-zero host portion is the network address and the all-one host portion is the directed broadcast address. Special prefixes such as /31 and /32 have distinct uses.",
        commands.ipv4
      ),
    },
  },
  "private-ipv4": {
    overview:
      "Private IPv4 addresses are reserved for use inside private networks and are not globally routed on the public Internet.",
    concepts: {
      "Private IP Ranges": concept(
        "RFC 1918 private ranges are 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.",
        "These ranges can be reused by different organizations. Networks that need public Internet access commonly translate private addresses at an edge, but private addressing alone does not provide security.",
        [
          command("show ip interface brief", "Inspect IPv4 addresses configured on router interfaces."),
          command("show ip route", "Verify routes for private address ranges."),
        ]
      ),
      "Public vs Private IP": concept(
        "Public IPv4 addresses are globally allocated; private IPv4 addresses are reused within private networks.",
        "Private hosts usually reach public services through a gateway, often using NAT. Public reachability depends on routing and policy; NAT should not be treated as a substitute for firewall controls.",
        [
          command("show ip interface brief", "Inspect addresses on router interfaces."),
          command("show ip nat translations", "Inspect active translations on Cisco IOS devices with NAT configured."),
        ],
        "The NAT command applies only when Cisco IOS NAT is configured."
      ),
    },
  },
  ipv6: {
    overview:
      "IPv6 uses 128-bit addresses and prefix lengths, with address configuration and neighbor discovery designed for large routed networks.",
    concepts: {
      "IPv6 Structure": concept(
        "An IPv6 address contains 128 bits written as eight hexadecimal groups.",
        "Zero compression can shorten an address, and a prefix length identifies the network portion. IPv6 interfaces can have multiple addresses for different scopes and purposes.",
        commands.ipv6
      ),
      "Prefix Length": concept(
        "An IPv6 prefix length specifies how many leading address bits identify a network.",
        "A prefix such as /64 is common for IPv6 LAN subnets. Prefix length guides on-link decisions and routing, and is configured with the interface address.",
        commands.ipv6
      ),
      "IPv6 Configuration": concept(
        "IPv6 can be configured manually or learned through stateless address autoconfiguration and DHCPv6.",
        "Hosts use Neighbor Discovery for local-link functions and a router advertisement to learn network prefix and default-router information. Routers must have IPv6 forwarding enabled to route between interfaces.",
        [
          command("show ipv6 interface brief", "Verify IPv6 addresses and interface state."),
          command("show ipv6 route", "Verify IPv6 routes."),
          command("show ipv6 neighbors", "Inspect IPv6 neighbor cache entries."),
        ]
      ),
    },
  },
  "ipv6-types": {
    overview:
      "IPv6 address types describe reachability and delivery scope, such as global, local-link, unique-local, anycast, and multicast.",
    concepts: {
      "Global Unicast": concept(
        "A globally unique IPv6 address intended for routable communication.",
        "Global unicast addresses are allocated from the global unicast range and can be routed between networks when valid routing and policy are present.",
        commands.ipv6
      ),
      "Unique Local": concept(
        "A private-scope IPv6 address intended for communication within an organization or set of connected networks.",
        "Unique local addresses are not intended to be routed on the public Internet. They can be used alongside global addresses and should be planned to avoid overlapping prefixes between connected organizations.",
        commands.ipv6
      ),
      "Link Local": concept(
        "A link-local IPv6 address is valid only on its local link and is used for Neighbor Discovery.",
        "Routers and hosts use link-local addresses for local-link communication and as next-hop addresses in many routing protocol exchanges. Link-local traffic is not forwarded by routers.",
        [
          command("show ipv6 interface <interface>", "Inspect IPv6 addresses and link-local state on an interface."),
          command("show ipv6 neighbors", "Inspect discovered link-local neighbors."),
        ]
      ),
      Anycast: concept(
        "An anycast address is assigned to multiple interfaces, with routing delivering traffic to one instance.",
        "Anycast uses the unicast address format; the routing system selects a reachable instance, commonly the nearest according to routing metrics. It is often used for resilient shared services.",
        [
          command("show ipv6 route", "Inspect routes that determine the selected anycast destination."),
          command("show ipv6 interface brief", "Review configured IPv6 addresses."),
        ]
      ),
      Multicast: concept(
        "An IPv6 multicast address identifies a group of interfaces that receive packets sent to that group.",
        "IPv6 uses multicast for functions including Neighbor Discovery and service delivery; it does not use broadcast addresses. Scope in the multicast address limits where traffic is intended to travel.",
        [
          command("show ipv6 mld groups", "Inspect multicast listener groups on supported Cisco platforms."),
          command("show ipv6 interface <interface>", "Review IPv6 interface multicast settings."),
        ],
        "MLD command syntax and availability vary by Cisco platform."
      ),
      "Modified EUI-64": concept(
        "Modified EUI-64 is one method for deriving an IPv6 interface identifier from a 48-bit MAC address.",
        "The method inserts a fixed value into the MAC-derived identifier and flips a bit in the process. Modern privacy extensions and manual identifiers are also common, so an IPv6 interface identifier should not always be assumed to reveal a device MAC.",
        [
          command("show ipv6 interface <interface>", "Inspect the resulting IPv6 interface address."),
          command("show ipv6 interface brief", "Review configured IPv6 addresses."),
        ]
      ),
    },
  },
  "client-ip": {
    overview:
      "Client IP verification checks the address, prefix or mask, default gateway, DNS servers, and interface state on the endpoint operating system.",
    concepts: {
      Windows: concept(
        "Use Windows networking tools to inspect and renew client network configuration.",
        "Check that the active adapter has an expected address, subnet mask, gateway, and DNS servers. Compare its settings with the intended VLAN and DHCP scope before renewing a lease.",
        [
          command("ipconfig /all", "Display addresses, gateway, DNS, DHCP, and adapter details."),
          command("ipconfig /release && ipconfig /renew", "Release and request a DHCP lease on Windows."),
          command("ipconfig /flushdns", "Clear the Windows DNS resolver cache."),
        ],
        "Run these commands in Command Prompt or PowerShell; DHCP renewals can briefly interrupt connectivity."
      ),
      macOS: concept(
        "Use macOS network tools to inspect interface addresses, routes, and DNS configuration.",
        "Verify the active Wi-Fi or Ethernet interface, its assigned address, router, and DNS servers. Interface names vary by Mac model and configuration.",
        [
          command("ifconfig", "List interface addresses and link state."),
          command("ipconfig getifaddr en0", "Display the IPv4 address for en0 when that is the active interface."),
          command("networksetup -getinfo Wi-Fi", "Display network settings for the Wi-Fi service."),
        ],
        "macOS interface names and service names can differ between devices."
      ),
      Linux: concept(
        "Use Linux networking tools to inspect addresses, routes, DNS, and link state.",
        "Confirm the expected address and prefix on the active interface, a valid default route, and working DNS configuration. NetworkManager and systemd-resolved may manage settings depending on the distribution.",
        [
          command("ip addr", "List interface addresses and state."),
          command("ip route", "Display the IPv4 routing table and default route."),
          command("resolvectl status", "Inspect DNS configuration on systems using systemd-resolved."),
        ],
        "Available utilities depend on the Linux distribution and network-management stack."
      ),
    },
  },
  "wireless-principles": {
    overview:
      "Wireless fundamentals include radio-frequency behavior, channel planning, SSID identity, and link security.",
    concepts: {
      "Non-overlapping Wi-Fi Channels": concept(
        "Channel plans reduce co-channel and adjacent-channel interference between nearby access points.",
        "The usable channels and channel widths depend on the regulatory domain and Wi-Fi band. In 2.4 GHz, commonly planned non-overlapping 20 MHz channels are 1, 6, and 11 in many regions; 5 and 6 GHz planning differs.",
        commands.wirelessClient,
        "Client scan commands show nearby networks; controller and AP commands for channel planning are platform-specific."
      ),
      SSID: concept(
        "An SSID is the network name advertised by a wireless LAN.",
        "An SSID maps clients to a WLAN profile and its security and policy settings. Hiding an SSID does not provide meaningful access control; authentication and encryption should be configured.",
        [
          command("netsh wlan show networks mode=bssid", "Windows: list visible WLANs and access-point details."),
          command("nmcli device wifi list", "Linux with NetworkManager: list visible WLANs."),
        ],
        "Use controller-specific show commands to inspect configured SSIDs."
      ),
      "Radio Frequency (RF)": concept(
        "RF is the radio signal used to carry wireless data between clients and access points.",
        "Signal strength, noise, interference, attenuation, antenna placement, and channel width all affect wireless performance. RF surveys and controller telemetry help identify coverage and interference issues.",
        commands.wirelessClient,
        "Client scans provide a local view; detailed RF metrics require AP or controller tooling."
      ),
      "Wireless Encryption": concept(
        "Wireless encryption protects data on the radio link and works with authentication to control network access.",
        "Use current supported security such as WPA2-AES or WPA3 where compatible, and avoid obsolete protocols. Enterprise WLANs commonly use 802.1X authentication; personal WLANs commonly use a pre-shared key.",
        [
          command("netsh wlan show interfaces", "Windows: inspect the connected WLAN and security details."),
          command("nmcli -f IN-USE,SSID,SECURITY device wifi list", "Linux with NetworkManager: inspect discovered WLAN security modes."),
        ],
        "Configuration and verification commands depend on the wireless controller or access-point platform."
      ),
    },
  },
  virtualization: {
    overview:
      "Virtualization abstracts compute or network resources so multiple isolated services can share physical infrastructure.",
    concepts: {
      "Server Virtualization": concept(
        "A hypervisor runs multiple virtual machines on shared physical server hardware.",
        "Each VM has virtual CPU, memory, storage, and network interfaces. Virtual switches and port groups connect VMs to one another or to physical networks while isolation and policy are managed by the hypervisor.",
        [
          command("show interfaces status", "On a connected switch, verify the physical server-facing port."),
          command("show mac address-table", "On a connected switch, inspect learned VM or host MAC addresses."),
        ],
        "VM inventory and virtual-switch commands are hypervisor-specific."
      ),
      Containers: concept(
        "Containers package applications and share the host operating-system kernel.",
        "Container networking can use bridges, overlays, or host networking. Network namespaces and orchestration policy determine how containers reach each other and external networks.",
        [
          command("docker network ls", "List Docker networks on a host with Docker installed."),
          command("docker network inspect <network>", "Inspect a Docker network and connected endpoints."),
        ],
        "Container commands apply to Docker; other runtimes and orchestrators use different tools."
      ),
      VRFs: concept(
        "A VRF maintains a separate routing table on a shared router or Layer 3 switch.",
        "VRFs provide routing-table separation for tenants or network services. Interfaces are assigned to a VRF, and route leaking or shared services require explicit design and configuration.",
        commands.vrf,
        "VRF command syntax varies across IOS, IOS XE, and other Cisco operating systems."
      ),
    },
  },
  "switching-concepts": {
    overview:
      "Ethernet switches learn source MAC addresses, build forwarding tables, and forward or flood frames within Layer 2 domains.",
    concepts: {
      "MAC Learning and Aging": concept(
        "A switch learns source MAC addresses on ingress ports and ages dynamic entries after inactivity.",
        "The forwarding table maps a MAC address and VLAN to an interface. Aging removes stale dynamic entries; static entries can be configured on supported platforms.",
        commands.mac
      ),
      "Frame Switching": concept(
        "A switch forwards a frame to the port associated with its destination MAC address in the same VLAN.",
        "The switch learns from the source MAC, looks up the destination MAC, and forwards known unicast traffic only where needed. VLAN membership limits the Layer 2 forwarding domain.",
        [
          command("show mac address-table", "Inspect destination MAC-to-port mappings."),
          command("show interfaces switchport", "Review Layer 2 mode and VLAN settings on supported switches."),
        ]
      ),
      "Frame Flooding": concept(
        "A switch floods broadcasts, some multicasts, and unknown unicasts out eligible ports in the same VLAN.",
        "Flooding enables delivery when the destination is a broadcast or has not yet been learned. VLAN boundaries and spanning tree constrain where frames can travel.",
        [
          command("show mac address-table", "Check whether a destination MAC has been learned."),
          command("show vlan brief", "Verify the VLAN and its active access ports."),
        ]
      ),
      "MAC Address Table": concept(
        "The MAC address table records learned and configured Layer 2 forwarding entries.",
        "Entries are associated with a VLAN and interface and may be dynamic, static, or secure depending on configuration. Unexpected movement or excessive learning can indicate a loop, misconnection, or host-mobility event.",
        commands.mac
      ),
    },
  },
};
