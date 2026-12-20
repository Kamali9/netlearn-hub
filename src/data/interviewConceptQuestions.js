export const interviewConceptQuestions = [
  {
    id: "osi-layers",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "Can you describe the seven OSI layers and give a networking example for each?",
    answer:
      "From bottom to top: Physical carries signals and bits; Data Link handles frames and local MAC delivery; Network handles logical addressing and routing; Transport provides end-to-end delivery such as TCP or UDP; Session manages dialog; Presentation handles representation such as encoding or encryption; Application provides protocols used by applications, such as DNS or HTTP. Switches primarily operate at Layer 2, routers at Layer 3, while real devices can work across several layers.",
    keyPoints: [
      "Troubleshoot from evidence, not by mechanically walking every layer.",
      "Encapsulation adds headers as data moves down the stack; receiving devices decapsulate it.",
      "TCP and UDP are Layer 4 protocols; IP is Layer 3; Ethernet is Layer 2.",
    ],
    example: "For a web request, Ethernet delivers the frame locally, IP routes the packet, TCP manages the connection, and HTTP carries the application request.",
  },
  {
    id: "tcp-vs-udp",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "What is the difference between TCP and UDP, and when would you use each?",
    answer:
      "TCP is connection-oriented and provides ordered, reliable byte-stream delivery with acknowledgments and retransmissions. UDP is connectionless and has less transport overhead, but does not itself guarantee delivery or ordering. Applications choose the transport based on their requirements; UDP is not automatically faster if the application must rebuild reliability itself.",
    keyPoints: [
      "TCP is common for HTTPS, SSH, and many file transfers.",
      "UDP is common for DNS queries, voice/video real-time traffic, and DHCP.",
      "Both use port numbers to identify application endpoints.",
    ],
    example: "A voice application may prefer timely UDP packets over retransmitting audio that has already missed its playback deadline.",
  },
  {
    id: "tcp-handshake",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "Explain the TCP three-way handshake.",
    answer:
      "The initiating host sends SYN with an initial sequence number. The receiver responds with SYN-ACK, acknowledging the first sequence and providing its own. The initiator replies with ACK, after which both sides can exchange application data. A successful handshake proves that a TCP connection was established to that endpoint and port at that moment; it does not prove that the application is healthy.",
    keyPoints: [
      "SYN starts connection establishment; ACK confirms received sequence data.",
      "A reset or timeout can point to different failure causes, so correlate packet captures with firewall and server logs.",
    ],
    example: "If a client repeatedly sends SYN packets and receives no response, investigate the return path, filtering, and whether the destination is listening.",
  },
  {
    id: "cidr-subnetting",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What does CIDR notation mean? How many addresses are in a /26 subnet?",
    answer:
      "CIDR shows how many leading bits identify the network. IPv4 has 32 bits, so a /26 leaves 6 host bits and contains 2^6, or 64, total addresses. In a typical IPv4 subnet, the network and broadcast addresses are reserved, leaving 62 conventional host addresses; point-to-point and special-use subnet rules can differ.",
    keyPoints: [
      "A longer prefix means a smaller address block.",
      "A /24 has 256 total IPv4 addresses; a /26 has 64.",
      "Always confirm the actual network boundary, not just the address count.",
    ],
    example: "192.168.10.64/26 spans 192.168.10.64 through 192.168.10.127; .64 is the network and .127 the broadcast address.",
  },
  {
    id: "arp-and-ndp",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "How does a host learn the Layer 2 address for a next hop in IPv4 and IPv6?",
    answer:
      "IPv4 uses ARP to resolve a local IPv4 next-hop address to a MAC address. IPv6 uses Neighbor Discovery Protocol (NDP), which is part of ICMPv6 and uses Neighbor Solicitation and Advertisement messages. For off-subnet traffic, the host resolves its default gateway's MAC, not the remote server's MAC.",
    keyPoints: [
      "ARP requests are broadcast on the local Layer 2 segment.",
      "IPv6 NDP also supports router discovery and reachability functions.",
      "A missing or stale neighbor entry can affect local forwarding even when IP settings look correct.",
    ],
    example: "A host sending to a remote subnet uses the gateway IP as the next hop and resolves the gateway's local MAC.",
  },
  {
    id: "mtu-and-mss",
    category: "Fundamentals",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "What is the difference between MTU and TCP MSS?",
    answer:
      "MTU is the largest Layer 3 packet a link can carry without fragmentation at that layer. TCP MSS is the maximum TCP payload advertised by an endpoint and is derived from the path MTU after IP and TCP headers are considered. Tunnels add encapsulation overhead, so an effective path MTU can be smaller than the physical interface MTU.",
    keyPoints: [
      "An MTU mismatch or blocked Path MTU Discovery messages can cause partial connectivity.",
      "MSS adjustment can help TCP across a smaller-MTU tunnel, but should follow measurement and design policy.",
    ],
    example: "Small pings may pass across a VPN while larger transfers stall because the effective tunnel MTU is lower.",
  },
  {
    id: "vlan-purpose",
    category: "Switching",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What is a VLAN, and what problem does it solve?",
    answer:
      "A VLAN creates a separate Layer 2 broadcast domain on switching infrastructure. It lets an organization group devices logically, limit broadcast scope, and apply different addressing or security policy without requiring a separate physical switch for every group. Communication between VLANs requires Layer 3 routing.",
    keyPoints: [
      "A VLAN is not itself a security boundary unless routing and policy are designed accordingly.",
      "Access ports normally connect endpoints to a VLAN; trunks carry multiple VLANs between network devices.",
    ],
    example: "Staff and guest devices can use separate VLANs with distinct gateways and access policies.",
  },
  {
    id: "access-port-vs-trunk",
    category: "Switching",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "How does an access port differ from a trunk port?",
    answer:
      "An access port normally carries traffic for one data VLAN to an endpoint. A trunk carries multiple VLANs between network devices and identifies VLAN membership using tags, commonly IEEE 802.1Q. Native-VLAN behavior and allowed-VLAN lists must be consistent with the network design.",
    keyPoints: [
      "An IP phone connection may use a data VLAN and a separately configured voice VLAN.",
      "Do not assume that a link is a trunk just because it connects two switches; verify operational state.",
    ],
    example: "A switch uplink may carry VLANs 10, 20, and 30, while a desktop access port carries only VLAN 20.",
  },
  {
    id: "mac-learning-flooding",
    category: "Switching",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "How does an Ethernet switch learn MAC addresses and decide where to forward a frame?",
    answer:
      "A switch learns the source MAC address and VLAN of an incoming frame and associates them with the ingress port in its MAC table. It forwards a known unicast toward the learned destination port. It floods broadcasts and unknown unicasts within the VLAN, excluding the ingress port, subject to security and spanning-tree state.",
    keyPoints: [
      "Dynamic MAC entries age out if they are not refreshed.",
      "A switch does not normally forward a Layer 2 frame between VLANs.",
      "Repeated MAC moves can indicate a loop, host movement, or topology issue.",
    ],
    example: "If the destination MAC is not yet learned, the first unicast may be flooded within that VLAN; the reply helps the switch learn the sender.",
  },
  {
    id: "stp-purpose-root",
    category: "Switching",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "Why is Spanning Tree Protocol used, and how is the root bridge selected?",
    answer:
      "STP prevents Layer 2 loops by allowing redundant physical links while placing selected ports into a non-forwarding role. Bridges compare bridge IDs, which include priority and MAC address; the lowest bridge ID wins and becomes root. Root and designated port selection then follows the topology and path costs.",
    keyPoints: [
      "A Layer 2 loop can cause broadcast storms, duplicate frames, and MAC-table instability.",
      "Root bridge placement should be intentional and verified for each relevant VLAN or STP instance.",
      "RSTP converges faster than classic STP by using alternate roles and rapid transition behavior.",
    ],
    example: "A pair of redundant uplinks can remain available while STP blocks one path to prevent a loop.",
  },
  {
    id: "portfast-bpduguard",
    category: "Switching",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "What are PortFast and BPDU Guard, and where should they be used?",
    answer:
      "PortFast lets an edge port transition quickly to forwarding instead of waiting through normal STP transition states. BPDU Guard disables a protected edge port if it receives a BPDU, which helps prevent an unexpected switch from creating a loop. Use them on appropriate endpoint-facing ports according to the platform's design and policy.",
    keyPoints: [
      "PortFast does not disable spanning tree.",
      "BPDU Guard is a protection; it is not a substitute for correct topology design.",
      "Do not enable edge settings indiscriminately on inter-switch links.",
    ],
    example: "A desktop port can use edge behavior; receiving a BPDU there can trigger protection and require investigation.",
  },
  {
    id: "lacp-etherchannel",
    category: "Switching",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What is EtherChannel, and how does LACP help form one?",
    answer:
      "EtherChannel combines compatible physical links into one logical port-channel for aggregate capacity and link redundancy. LACP is a standards-based protocol that negotiates compatible member links; both ends need compatible settings. Traffic is distributed using a hashing algorithm, so one individual flow usually uses one member link rather than the sum of all links.",
    keyPoints: [
      "Member ports need compatible speed, duplex, VLAN/trunk settings, and Layer 2 or Layer 3 mode.",
      "LACP active sends negotiation packets; passive responds. Two passive ends do not initiate a bundle.",
      "A bundle does not guarantee every single flow receives the total channel bandwidth.",
    ],
    example: "A four-link 1 Gbps channel provides multiple-flow aggregate capacity, but a single hashed flow may remain on one 1 Gbps member.",
  },
  {
    id: "router-vs-layer3-switch",
    category: "Routing",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "What is the difference between a router and a Layer 3 switch?",
    answer:
      "Both can route packets between IP networks. A Layer 3 switch commonly performs high-speed routing within campus LANs using switched interfaces and SVIs, while routers often provide broader WAN, edge, or service features. The actual distinction depends on platform capabilities, licensing, interfaces, scale, and design requirements.",
    keyPoints: [
      "An SVI can provide the default gateway for a VLAN on a Layer 3 switch.",
      "Choose based on required features and architecture, not only the device label.",
    ],
    example: "A campus distribution switch may route between user VLANs while an edge router connects the site to a provider.",
  },
  {
    id: "route-selection-order",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "How does a router choose between multiple routes to a destination?",
    answer:
      "First it uses longest-prefix match to choose the most specific matching route. When competing routes have the same prefix, administrative distance helps choose between route sources; the routing protocol's metric then selects among paths from that source. Next-hop resolution and policy can also affect the installed forwarding entry.",
    keyPoints: [
      "Longest-prefix match is evaluated before comparing administrative distance across different prefixes.",
      "Administrative distance and metric answer different questions.",
      "Verify the exact destination lookup rather than assuming the lowest metric always wins.",
    ],
    example: "A /24 route normally beats a /16 route for an address inside the /24, even if the /16 came from a route source with lower administrative distance.",
  },
  {
    id: "ospf-link-state",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "How does OSPF build routes, and what is an area used for?",
    answer:
      "OSPF routers exchange link-state information, build a link-state database for their area, and run SPF to calculate paths using cost. Areas provide a hierarchy that can limit the scope of topology information and improve scalability; Area 0 is the backbone and connects to other areas through area border routers.",
    keyPoints: [
      "Neighbors must agree on key interface and area parameters before exchanging database information.",
      "OSPF cost is used to compare paths within OSPF.",
      "A single-area design is common in smaller networks; multi-area design needs deliberate summarization and topology planning.",
    ],
    example: "An ABR connects an access area to Area 0 and can summarize routes between areas when the design supports it.",
  },
  {
    id: "ospf-dr-bdr",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What are the DR and BDR in OSPF, and when are they elected?",
    answer:
      "On broadcast and some multiaccess network types, OSPF elects a Designated Router and Backup Designated Router to reduce the number of adjacencies and coordinate database exchange. Priority determines eligibility and preference; ties are broken by router ID. Point-to-point links do not use a DR/BDR election.",
    keyPoints: [
      "An interface priority of zero makes that router ineligible.",
      "The election is not generally preemptive; a later higher-priority router does not necessarily displace the current DR.",
      "Always confirm the interface network type before interpreting neighbor states.",
    ],
    example: "On a shared Ethernet segment, DROther routers may be 2-Way with one another while forming Full adjacencies with the DR and BDR.",
  },
  {
    id: "bgp-vs-ospf",
    category: "Routing",
    experience: "4-6 years",
    questionType: "Comparison",
    question: "How do BGP and OSPF differ, and where would you typically use them?",
    answer:
      "OSPF is an interior link-state routing protocol commonly used to find paths within an organization. BGP is a path-vector protocol used to exchange routes between autonomous systems and also for some large internal designs. BGP policy and path attributes support administrative control across domains, while OSPF uses link-state topology and cost within its scope.",
    keyPoints: [
      "BGP best-path selection is policy-driven and considers multiple attributes.",
      "OSPF uses areas and SPF; BGP exchanges reachability with path attributes.",
      "Neither protocol is universally better; select based on scale and routing policy needs.",
    ],
    example: "An enterprise may use OSPF internally and eBGP to exchange routes with an ISP.",
  },
  {
    id: "fhrp-comparison",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "What problem do HSRP, VRRP, and GLBP solve?",
    answer:
      "First-hop redundancy protocols provide hosts with a resilient default gateway using a virtual IP and MAC. HSRP and VRRP generally provide active/standby gateway behavior, while GLBP can distribute hosts across multiple active forwarders where supported. Hosts keep using the virtual gateway during a router failure or role change.",
    keyPoints: [
      "The virtual gateway is separate from each router's physical interface address.",
      "Priority, tracking, preemption, and timers influence role selection and failover.",
      "Protocol support and command syntax vary by platform.",
    ],
    example: "Two distribution switches can share a virtual gateway for a client VLAN so one device can take over if its peer fails.",
  },
  {
    id: "dhcp-dora",
    category: "Services",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What are the four DHCP DORA steps?",
    answer:
      "DORA stands for Discover, Offer, Request, and Acknowledge. The client discovers servers, a server offers configuration, the client requests an offer, and the server acknowledges the lease. DHCP also supplies options such as subnet mask, default gateway, DNS servers, and lease time.",
    keyPoints: [
      "Client discovery begins as a broadcast before the client has a usable address.",
      "A DHCP relay can forward requests across a routed boundary.",
      "A valid lease does not prove that the gateway or DNS service is reachable.",
    ],
    example: "A client may receive an address and gateway from DHCP but still fail if the supplied DNS server is unavailable.",
  },
  {
    id: "dns-resolution",
    category: "Services",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "Walk through a typical DNS lookup for a hostname.",
    answer:
      "The client checks local caches and configured name-resolution sources, then asks a recursive resolver. If the resolver has no cached answer, it follows DNS delegation from root to the relevant top-level and authoritative servers, caches the response according to its TTL, and returns it to the client. Enterprise split DNS and forwarding can change the path.",
    keyPoints: [
      "Authoritative servers publish zone data; recursive resolvers find answers on behalf of clients.",
      "A/AAAA records map names to IPv4/IPv6 addresses; CNAME records alias names.",
      "A DNS answer can be stale or correct while the service itself is unavailable.",
    ],
    example: "An internal hostname may resolve differently on corporate DNS than on a public resolver because of split-horizon DNS.",
  },
  {
    id: "nat-pat",
    category: "Services",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "What is the difference between NAT and PAT?",
    answer:
      "NAT translates IP addresses between address spaces. PAT, often called NAT overload, also uses transport-layer ports so many inside hosts can share one or a small number of outside addresses. Static NAT typically provides a fixed mapping, while dynamic NAT allocates addresses from a pool.",
    keyPoints: [
      "NAT is not a substitute for a firewall or access-control policy.",
      "Inside/outside roles, match rules, routes, and return traffic all matter.",
      "Translation behavior varies by platform and configuration.",
    ],
    example: "A branch router may translate many private client addresses to one public interface address using PAT.",
  },
  {
    id: "ntp-importance",
    category: "Services",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "Why is NTP important in a network?",
    answer:
      "NTP synchronizes device clocks so logs, authentication, certificates, monitoring, and incident timelines can be correlated. Network devices should use approved, reachable time sources and a consistent hierarchy. A clock that is far out of sync can make otherwise valid certificates or authentication flows fail.",
    keyPoints: [
      "Use redundant trusted time sources where the design allows.",
      "Verify timezone and clock synchronization state when comparing logs.",
      "NTP itself does not provide a complete logging or monitoring solution.",
    ],
    example: "During an outage review, synchronized router, firewall, and server logs help establish which event happened first.",
  },
  {
    id: "snmp-v2-v3",
    category: "Operations",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "How does SNMPv3 improve on SNMPv2c?",
    answer:
      "SNMPv2c commonly uses community strings and does not provide the same built-in message authentication and privacy protections as SNMPv3. SNMPv3 supports security levels with authentication and optional encryption, along with user-based access control. Use the strongest compatible settings and restrict management access to approved systems.",
    keyPoints: [
      "SNMP polling retrieves management data; traps or informs send notifications.",
      "Limit views and access to only the required objects and monitoring hosts.",
      "Use secure management networks and protect credentials.",
    ],
    example: "A monitoring platform can poll interface counters and receive link-state notifications using a restricted SNMPv3 account.",
  },
  {
    id: "syslog-severity",
    category: "Operations",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What are Syslog severity levels, and how do you use them?",
    answer:
      "Syslog defines severity values from 0 (Emergency) through 7 (Debug); lower numbers indicate more severe conditions. Devices can send selected messages to a remote collector, where timestamps, facility, source, and severity help correlate events. Filtering should retain enough detail for operations without creating unmanageable noise.",
    keyPoints: [
      "Severity is not the same as facility; facility identifies the message source category.",
      "Time synchronization and consistent device identity improve correlation.",
      "A missing log message does not prove an event did not occur; check logging configuration and transport.",
    ],
    example: "A link flap warning from a switch can be correlated with a routing adjacency reset and user impact at the same timestamp.",
  },
  {
    id: "qos-components",
    category: "Operations",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What are the main stages of QoS, and how do policing and shaping differ?",
    answer:
      "QoS commonly classifies traffic, marks it, queues and schedules it, and may police or shape rates. Policing enforces a rate by dropping or remarking excess traffic; shaping buffers and delays excess traffic to smooth the output rate. QoS manages congestion and relative treatment; it does not create bandwidth.",
    keyPoints: [
      "Classification should be trusted only at appropriate network boundaries.",
      "DSCP is a Layer 3 marking; CoS is a Layer 2 802.1Q priority field.",
      "Validate QoS with class counters and drops at the actual bottleneck.",
    ],
    example: "A WAN edge may prioritize voice packets while shaping bulk traffic to the provider's committed rate.",
  },
  {
    id: "standard-vs-extended-acl",
    category: "Security",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "How do standard and extended IPv4 ACLs differ?",
    answer:
      "A standard IPv4 ACL primarily filters on source address. An extended ACL can also match source and destination, protocol, and transport ports. ACL entries are evaluated in order and typically end with an implicit deny, so placement, sequencing, and explicit documentation matter.",
    keyPoints: [
      "Standard ACLs are often placed closer to the destination; extended ACLs are often placed closer to the source, subject to design.",
      "A permit for ICMP does not permit application TCP/UDP traffic.",
      "Use least privilege and verify counters after a controlled test.",
    ],
    example: "An extended ACL can permit HTTPS from a user subnet to one server while denying other traffic to that server.",
  },
  {
    id: "tacacs-radius",
    category: "Security",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "Compare TACACS+ and RADIUS for network-device administration.",
    answer:
      "Both centralize AAA, but TACACS+ commonly uses TCP 49, separates authentication, authorization, and accounting, and encrypts the packet body. RADIUS commonly uses UDP 1812 for authentication and 1813 for accounting and combines authentication and authorization behavior more closely; traditionally only the password field is obscured. Exact features depend on implementations and deployment.",
    keyPoints: [
      "TACACS+ is often chosen for granular device-command authorization.",
      "RADIUS is widely used for network access such as 802.1X and VPN authentication.",
      "Use local fallback accounts carefully and test failure behavior before deployment.",
    ],
    example: "A TACACS+ policy can authenticate an administrator and authorize which command levels that person may use.",
  },
  {
    id: "ipsec-vpn-concepts",
    category: "Security",
    experience: "4-6 years",
    questionType: "Conceptual",
    question: "At a high level, how does an IPsec site-to-site VPN protect traffic?",
    answer:
      "The peers authenticate and negotiate security parameters using IKE. With IKEv2, they establish an IKE security association and one or more Child SAs for protected traffic. IPsec ESP then provides the negotiated packet protection, while routes, traffic selectors, firewall policy, and NAT handling determine which traffic uses the tunnel.",
    keyPoints: [
      "A tunnel control session being up does not prove data traffic is flowing.",
      "Both peers must agree on compatible algorithms, identities, selectors, and lifetimes.",
      "Protect pre-shared keys or certificates and follow approved cryptographic policy.",
    ],
    example: "A site-to-site tunnel can protect traffic between selected subnets at two offices without encrypting unrelated internet-bound traffic.",
  },
  {
    id: "wpa2-wpa3",
    category: "Wireless",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "What are the differences between WPA2-Personal, WPA2-Enterprise, and WPA3?",
    answer:
      "Personal mode commonly authenticates with a shared passphrase; Enterprise mode uses 802.1X with an authentication server such as RADIUS. WPA3-Personal uses SAE instead of the WPA2-PSK handshake and improves protections, while WPA3-Enterprise uses enterprise authentication suites. Client, AP, and controller compatibility must be checked before migration.",
    keyPoints: [
      "Use unique credentials and certificate validation for enterprise authentication.",
      "Separate guest access and apply least-privilege policy.",
      "Transition modes can affect security and compatibility; test the client population.",
    ],
    example: "A corporate SSID can use 802.1X while a guest SSID uses a separately isolated access policy.",
  },
  {
    id: "wifi-frequency-bands",
    category: "Wireless",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "Compare 2.4 GHz, 5 GHz, and 6 GHz Wi-Fi bands.",
    answer:
      "2.4 GHz generally offers broader propagation but fewer non-overlapping channels and more interference. 5 GHz offers more channel capacity and is common for enterprise WLANs, with range affected by channel and environment. 6 GHz provides additional spectrum for compatible Wi-Fi 6E/7 clients and access points, but requires supported hardware and regulatory approval.",
    keyPoints: [
      "Real coverage depends on power, antennas, building materials, channel width, and client capability.",
      "Wider channels use more spectrum and can reduce the number of available channels.",
      "Design for capacity and roaming, not only signal strength.",
    ],
    example: "A dense office may steer capable clients to 5 or 6 GHz while retaining 2.4 GHz for legacy or IoT devices.",
  },
  {
    id: "ssid-bssid",
    category: "Wireless",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What is the difference between an SSID and a BSSID?",
    answer:
      "The SSID is the WLAN name presented to users. A BSSID identifies a particular basic service set, commonly represented by an AP radio's MAC address. Multiple APs can advertise the same SSID with different BSSIDs, allowing a client to roam between cells while using the same WLAN name.",
    keyPoints: [
      "The SSID is not a security control by itself.",
      "Client roaming decisions depend on client behavior and WLAN design.",
      "A visible SSID does not prove authentication or network access will succeed.",
    ],
    example: "A laptop can keep the same corporate SSID while roaming from one AP radio/BSSID to another.",
  },
  {
    id: "controller-based-wireless",
    category: "Wireless",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "What is the difference between autonomous and controller-based access points?",
    answer:
      "An autonomous AP is configured and managed individually. In a controller-based design, a WLAN controller centralizes policy and management for APs, which can simplify configuration, roaming, and monitoring at scale. AP operating modes and forwarding behavior vary by vendor and design.",
    keyPoints: [
      "Central management does not remove the need for correct VLAN, routing, DHCP, and security configuration.",
      "Some deployments locally switch client traffic; others tunnel it to a controller.",
      "Plan controller redundancy and AP recovery behavior.",
    ],
    example: "A centrally managed campus can apply a common SSID and security policy to APs across multiple buildings.",
  },
  {
    id: "mpls-vs-sdwan",
    category: "WAN",
    experience: "4-6 years",
    questionType: "Comparison",
    question: "How would you compare MPLS WAN and SD-WAN?",
    answer:
      "MPLS is a provider service that forwards traffic using provider-managed labels and commonly offers predictable private WAN connectivity. SD-WAN is an overlay architecture that centrally applies policy and can use multiple underlay transports such as broadband, MPLS, or cellular. They are not mutually exclusive; an SD-WAN overlay can use MPLS as one underlay.",
    keyPoints: [
      "Compare availability, performance, security, operational model, and total cost.",
      "SD-WAN policy and orchestration do not eliminate underlay troubleshooting.",
      "Validate failover, application steering, and security design before migration.",
    ],
    example: "A branch can use broadband and LTE as underlays while SD-WAN selects paths based on application policy.",
  },
  {
    id: "vrf-vs-vlan",
    category: "Virtualization",
    experience: "4-6 years",
    questionType: "Comparison",
    question: "How do VLANs and VRFs differ?",
    answer:
      "A VLAN separates Layer 2 broadcast domains. A VRF provides a separate Layer 3 routing table and forwarding context on a device. They can be used together: VLAN interfaces may be assigned to different VRFs to keep routing domains isolated, subject to route leaking and policy design.",
    keyPoints: [
      "VLAN separation alone does not provide separate routing tables.",
      "VRFs can support overlapping IP address spaces.",
      "Route leaking between VRFs should be explicit and controlled.",
    ],
    example: "A shared router can host separate customer VRFs while each customer has its own VLANs and routing policies.",
  },
  {
    id: "overlay-underlay",
    category: "Architecture",
    experience: "4-6 years",
    questionType: "Conceptual",
    question: "Explain underlay and overlay networks.",
    answer:
      "The underlay is the physical or routed IP network that provides transport reachability. The overlay builds logical connectivity on top, often using encapsulation and control-plane signaling to create virtual segments independent of the physical topology. Both layers must be monitored because overlay symptoms can originate in the underlay.",
    keyPoints: [
      "Underlay routing should provide stable reachability between overlay tunnel endpoints.",
      "Encapsulation reduces effective payload MTU.",
      "VXLAN is one example of an overlay technology.",
    ],
    example: "A data-center VXLAN overlay can extend tenant segments across a routed IP fabric underlay.",
  },
  {
    id: "json-basics",
    category: "Automation",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What is JSON, and what data types does it support?",
    answer:
      "JSON is a text-based data-interchange format. It supports objects, arrays, strings, numbers, booleans, and null. Object keys are strings; arrays are ordered collections. JSON is commonly used in REST API requests and responses because it is human-readable and widely supported.",
    keyPoints: [
      "JSON syntax requires double-quoted strings and does not allow comments.",
      "A valid JSON document has one top-level value.",
      "Parsing and schema validation are different: syntactically valid data can still have the wrong fields or types.",
    ],
    example: "{\"device\":\"edge-01\",\"enabled\":true,\"vlans\":[10,20]}",
  },
  {
    id: "rest-api-basics",
    category: "Automation",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What do the common HTTP methods mean when used with a REST API?",
    answer:
      "GET retrieves a resource, POST commonly creates a resource or triggers an operation, PUT replaces a resource, PATCH updates part of a resource, and DELETE removes a resource. Exact behavior is defined by the API. Clients should handle authentication, status codes, errors, pagination, and rate limits.",
    keyPoints: [
      "Treat GET as read-oriented and avoid sending secrets in URLs.",
      "Use least-privilege API credentials and protect tokens.",
      "Confirm an operation's impact before issuing write or delete requests.",
    ],
    example: "A GET to a documented device endpoint can retrieve status; a PATCH may change configuration and should be reviewed before use.",
  },
  {
    id: "ansible-terraform-idempotence",
    category: "Automation",
    experience: "4-6 years",
    questionType: "Comparison",
    question: "What does idempotence mean in network automation, and how do Ansible and Terraform differ?",
    answer:
      "An idempotent operation can be repeated and still converge on the intended state without unintended extra changes. Ansible is commonly used for configuration management and task execution across devices; Terraform is commonly used to declare and manage infrastructure resources through providers and state. Both require reviewed plans, protected credentials, and controlled rollout practices.",
    keyPoints: [
      "Prefer desired-state modules over fragile command sequences where possible.",
      "Use check or plan modes when supported, but still review what the provider/module will do.",
      "Protect state files and secrets; test in a lab or canary before broad deployment.",
    ],
    example: "A playbook should leave a VLAN at its desired configuration on every run rather than creating duplicate or conflicting state.",
  },
  {
    id: "behavioral-major-incident",
    category: "Behavioral",
    experience: "2-4 years",
    questionType: "Behavioral",
    question: "Tell me about a time you helped resolve a major network incident.",
    answer:
      "Use STAR: describe the Situation and impact, your Task or responsibility, the Actions you personally took, and the Result. Be specific about how you gathered evidence, communicated status, followed change/incident processes, and validated recovery. Do not claim sole credit for a team response.",
    keyPoints: [
      "Choose a real example and remove confidential customer or company details.",
      "Explain what you did versus what the team did.",
      "Include a measurable result or a concrete lesson learned.",
    ],
    example: "You might describe isolating a failing uplink, coordinating a controlled failover, and confirming application recovery with service owners.",
  },
  {
    id: "behavioral-prioritization",
    category: "Behavioral",
    experience: "4-6 years",
    questionType: "Behavioral",
    question: "How do you prioritize multiple network incidents and communicate with non-technical stakeholders?",
    answer:
      "Prioritize by business impact, scope, safety, service criticality, and dependencies, using the organization's severity and incident process. Establish an owner and update cadence, translate technical findings into impact and next steps, and avoid promising an unverified restoration time. Reassess priority as evidence changes.",
    keyPoints: [
      "Separate confirmed facts from hypotheses.",
      "Communicate who is affected, what is being done, and when the next update will arrive.",
      "Escalate safety, security, and broad-impact issues promptly.",
    ],
    example: "During a partial WAN outage, report which sites and applications are affected, the current mitigation, and the next update time.",
  },
  {
    id: "hub-switch-router",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "How do a hub, a Layer 2 switch, and a router differ?",
    answer:
      "A hub repeats incoming bits to all ports and does not make forwarding decisions. A Layer 2 switch learns MAC addresses and forwards Ethernet frames within VLANs. A router forwards IP packets between networks using routes and separates broadcast domains.",
    keyPoints: [
      "A hub creates one shared collision domain; a switch creates a separate collision domain per port in full-duplex operation.",
      "Routers make Layer 3 forwarding decisions; Layer 3 switches can also route.",
      "Modern enterprise networks rarely use hubs.",
    ],
    example: "A switch connects devices in one VLAN, while the router or Layer 3 switch routes traffic between that VLAN and another subnet.",
  },
  {
    id: "static-vs-dynamic-routing",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "When would you use static routing versus a dynamic routing protocol?",
    answer:
      "Static routes are manually configured and predictable, making them useful for stub networks, default routes, or tightly controlled paths. Dynamic routing protocols exchange reachability and adapt to topology changes, which is useful as network size and path complexity grow. The design should account for failure detection, convergence, policy, and operational skill.",
    keyPoints: [
      "A default route is a static or dynamically learned route used when no more specific route matches.",
      "Static routes require operational updates when topology changes unless tracking or automation is used.",
      "Dynamic routing introduces protocol state and must be designed and secured.",
    ],
    example: "A small branch may use a static default route to its provider, while an enterprise core uses OSPF to exchange internal routes.",
  },
  {
    id: "eigrp-basics",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What is EIGRP, and what does DUAL do?",
    answer:
      "EIGRP is an advanced distance-vector routing protocol used in supported Cisco and multi-vendor environments. DUAL computes loop-free paths and maintains feasible successors when available, allowing fast convergence after some failures. EIGRP uses a composite metric, commonly based on bandwidth and delay by default, and supports classless routing and summarization.",
    keyPoints: [
      "A feasible successor is a loop-free backup path that meets the feasibility condition.",
      "EIGRP neighbors must have compatible autonomous-system and interface parameters.",
      "Feature support and behavior depend on platform and software release.",
    ],
    example: "If the successor path fails and a feasible successor exists, EIGRP may promote the backup without a full network-wide recomputation.",
  },
  {
    id: "cdp-vs-lldp",
    category: "Switching",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "What are CDP and LLDP, and how are they different?",
    answer:
      "CDP is Cisco's Layer 2 neighbor discovery protocol; LLDP is the IEEE vendor-neutral standard. Both advertise information such as device identity, port, capabilities, and platform on directly connected links. They help with inventory and troubleshooting but should be limited on untrusted access ports according to security policy.",
    keyPoints: [
      "Neighbor discovery is local to the link and does not replace an inventory system.",
      "Discovery information can expose device details.",
      "Use the protocol supported and approved for the device environment.",
    ],
    example: "A switch's neighbor table can help identify which switch port connects to a phone or access point.",
  },
  {
    id: "port-security",
    category: "Security",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "What does switch port security do, and what should you consider before using it?",
    answer:
      "Port security can limit or control which source MAC addresses are accepted on a switch access port. Depending on the platform and configured violation action, the switch may drop traffic, log a violation, or place the port into a protective state. It must be designed for real endpoint behavior such as phones, docks, and legitimate device moves.",
    keyPoints: [
      "Static, sticky, and dynamically learned secure MAC behavior differ in persistence and operations.",
      "A violation action can affect availability; understand recovery and escalation procedures.",
      "Port security is one control, not a replacement for identity-based access control.",
    ],
    example: "A port can allow a phone and one workstation behind it, but the allowed MAC count must match the actual topology.",
  },
  {
    id: "dot1x-network-access",
    category: "Security",
    experience: "2-4 years",
    questionType: "Conceptual",
    question: "How does 802.1X network access control work?",
    answer:
      "802.1X controls access to a wired or wireless network using a supplicant on the endpoint, an authenticator such as a switch or AP, and an authentication server commonly using RADIUS. EAP carries the authentication exchange, and the network device applies an authorized result such as a VLAN or access policy.",
    keyPoints: [
      "The endpoint, switch/AP, and RADIUS policy must interoperate.",
      "Certificate trust and supplicant configuration are common causes of access failures.",
      "Plan a fallback or remediation process for devices that cannot use 802.1X.",
    ],
    example: "A managed laptop authenticates with its device certificate and receives a corporate access policy.",
  },
  {
    id: "firewall-ids-ips",
    category: "Security",
    experience: "2-4 years",
    questionType: "Comparison",
    question: "How do a firewall, IDS, and IPS differ?",
    answer:
      "A firewall enforces traffic policy, often using state and application context. An IDS monitors traffic or events and alerts on suspicious activity, while an IPS is positioned to block or otherwise prevent selected traffic. These tools have different failure modes and should be tuned, monitored, and integrated with incident response.",
    keyPoints: [
      "A detection alert requires investigation; it is not automatically proof of compromise.",
      "Inline prevention can affect availability if rules or signatures are misconfigured.",
      "Use layered controls and least-privilege policy.",
    ],
    example: "A firewall may permit an approved application flow while an IPS inspects that flow for known malicious patterns.",
  },
  {
    id: "netflow-vs-snmp",
    category: "Operations",
    experience: "4-6 years",
    questionType: "Comparison",
    question: "What is the difference between SNMP monitoring and flow telemetry such as NetFlow?",
    answer:
      "SNMP is commonly used to poll device and interface counters, status, and inventory objects, and it can also deliver traps. Flow telemetry summarizes conversations or traffic metadata, helping show who communicated, where, and how much. Neither alone provides a complete picture; combine telemetry with logs, packet evidence, and application monitoring while following privacy policy.",
    keyPoints: [
      "SNMP counters are useful for interface health and utilization trends.",
      "Flow records are metadata, not necessarily packet payloads.",
      "Sampling, export configuration, retention, and time synchronization affect analysis quality.",
    ],
    example: "Interface counters can show a congested uplink, while flow records help identify which applications or endpoints contribute most traffic.",
  },
  {
    id: "network-purpose-components",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What is a computer network, why do organizations use one, and what are its main components?",
    answer:
      "A computer network is a set of connected devices that exchange data using agreed protocols. Networks let people and systems share services, communicate, and reach local or remote resources. Common components include endpoints, network interface cards (NICs), wired or wireless media, switches and access points, routers or Layer 3 switches, servers, and security controls.",
    keyPoints: [
      "Endpoints include laptops, phones, printers, servers, and IoT devices.",
      "A NIC provides the device's wired or wireless network interface and link-layer connectivity.",
      "Switches and access points connect devices locally; routers forward traffic between IP networks.",
    ],
    example:
      "An employee laptop uses its Wi-Fi NIC to connect to an access point, receives IP settings from DHCP, and reaches a file server through the LAN.",
  },
  {
    id: "nic-and-mac-address",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Conceptual",
    question: "What does a NIC do, and how is its MAC address used?",
    answer:
      "A network interface card (NIC) connects a device to Ethernet or Wi-Fi and sends or receives link-layer frames. A MAC address identifies an interface for delivery on its local Layer 2 network. Switches learn source MAC addresses to build forwarding tables; routers use IP addresses to route between networks and rebuild the Layer 2 frame at each routed hop.",
    keyPoints: [
      "A device may have multiple NICs and therefore multiple interface addresses.",
      "MAC addresses are not end-to-end routing addresses and may be randomized by modern clients.",
      "Check the active interface and VLAN before using a MAC address to trace a device.",
    ],
    example:
      "A switch learns a laptop's Ethernet MAC on the access port where its NIC sends a frame.",
  },
  {
    id: "lan-vs-wan",
    category: "Fundamentals",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "How do a LAN and a WAN differ, and when would an organization use each?",
    answer:
      "A LAN connects devices within a limited site such as a home, office, or building. A WAN connects networks over a broader geographic area, commonly linking branches, data centers, or cloud environments using provider circuits, VPNs, or internet connectivity. The distinction is about scope and design, not a single strict distance threshold.",
    keyPoints: [
      "A campus can contain multiple LANs connected by a campus backbone.",
      "WAN availability, latency, routing, and provider handoffs affect applications between sites.",
      "A VPN can provide logical connectivity over an underlying internet connection.",
    ],
    example:
      "A company uses a LAN inside each office and a WAN to connect those offices to its data center.",
  },
  {
    id: "layer2-vs-layer3-switch",
    category: "Switching",
    experience: "0-2 years",
    questionType: "Comparison",
    question: "What is the difference between a Layer 2 switch and a Layer 3 switch?",
    answer:
      "A Layer 2 switch forwards Ethernet frames using MAC addresses within VLANs. A Layer 3 switch can also route IP packets between networks, often using switched virtual interfaces as VLAN gateways. Both can exist in the same design; the required routing, policy, redundancy, and platform capabilities determine where each function belongs.",
    keyPoints: [
      "Separate VLANs are separate Layer 2 broadcast domains.",
      "Communication between VLANs requires Layer 3 routing and may require ACL or firewall policy.",
      "A Layer 3 switch is not automatically configured to route just because it supports the feature.",
    ],
    example:
      "Access switches can connect department endpoints, while a Layer 3 distribution switch routes between approved VLANs.",
  },
  {
    id: "department-vlan-isolation",
    category: "Switching",
    experience: "2-4 years",
    questionType: "Design",
    question: "Three departments share one Layer 2 switch. How would you let each department communicate internally but prevent direct communication between departments?",
    answer:
      "Create a separate VLAN and IP subnet for each department, then assign its endpoint ports as access ports in that VLAN. VLANs isolate Layer 2 broadcasts, but they do not by themselves prevent communication if inter-VLAN routing is available. Enforce a default-deny policy between department subnets at the Layer 3 gateway or firewall, adding only explicitly approved shared-service exceptions. If no interdepartment routing is required, do not provide a route between them.",
    keyPoints: [
      "Use explicit VLAN IDs, documented port assignments, and DHCP scopes or static addressing appropriate to each subnet.",
      "If switches are interconnected, allow only required VLANs on trunks and keep native-VLAN settings consistent.",
      "Validate both directions and test approved shared services as well as denied department-to-department traffic.",
    ],
    example:
      "Finance, HR, and Engineering use separate VLANs; a firewall permits each to reach DNS and approved shared services but denies direct access to the other department subnets.",
  },
  {
    id: "cisco-show-command-toolkit",
    category: "Operations",
    experience: "2-4 years",
    questionType: "Practical",
    question: "Which Cisco show commands do you use first to inspect configuration, interfaces, VLANs, routing, and device events?",
    answer:
      "I select read-only show commands based on the symptom and device role, then correlate their output with the affected path and a known-good device. Syntax and feature availability vary by platform and software release. I run commands only on authorized devices and redact credentials or sensitive configuration before sharing output.",
    keyPoints: [
      "Start with the command that tests the current hypothesis rather than collecting unrelated output.",
      "Compare operational state and counters, not only saved configuration.",
      "These commands inspect state; they do not replace change control for configuration changes.",
    ],
    commands: [
      { command: "show running-config", purpose: "View the active configuration; protect or redact sensitive values." },
      { command: "show ip interface brief", purpose: "Check Layer 3 interface addresses and up/down status." },
      { command: "show interfaces", purpose: "Review interface state, counters, errors, and traffic statistics." },
      { command: "show vlan brief", purpose: "View configured VLANs and access-port membership." },
      { command: "show interfaces trunk", purpose: "Check operational trunks and allowed or active VLANs." },
      { command: "show mac address-table", purpose: "Inspect learned MAC addresses, VLANs, and switch ports." },
      { command: "show ip route", purpose: "View the IPv4 routing table and selected routes." },
      { command: "show ip ospf neighbor", purpose: "Check OSPF neighbor state and adjacency." },
      { command: "show spanning-tree", purpose: "Review STP roles, states, and root information." },
      { command: "show cdp neighbors detail", purpose: "Discover directly connected Cisco devices and link details." },
      { command: "show logging", purpose: "Review available device events and recent messages." },
      { command: "show access-lists", purpose: "Inspect ACL entries and, where supported, match counters." },
    ],
  },
];
