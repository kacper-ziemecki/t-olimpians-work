// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Boty (bot) - XVII OIJ, III etap

    Obserwacje:
    1. Mapa to graf funkcyjny: drzewa "wpadające" w cykle. Bot startujący w v w czasie T odwiedza
       v i T kolejnych lokacji. Lokacji, do których nic nie prowadzi (liście), nikt inny nie odwiedzi,
       a czysty cykl (bez drzew) też potrzebuje własnego bota.
    2. Im większe T, tym mniej botów potrzeba (monotoniczność) - szukamy binarnie najmniejszego T,
       dla którego minimalna liczba botów jest <= M. Jeśli nawet dla T = N jest > M, to NIE.
    3. Drzewa, zachłannie od liści (porządek Kahna): w węźle pamiętamy największy zapas kroków
       bota, który do niego dochodzi. Gdy żaden bot nie dochodzi, stawiamy bota właśnie tu - to
       pokrywa węzeł i sięga najdalej w górę ze wszystkich możliwości.
    4. Cykl: najpierw liczymy, co pokrywają boty z drzew (dwa okrążenia, bo pokrycie się "zawija").
       Zostają niepokryte punkty na okręgu; każdy dodatkowy bot pokrywa łuk T + 1 kolejnych pól i
       BSO stoi w niepokrytym punkcie. Jeśli zaczniemy od punktu, w którym stoi bot optymalnego
       rozwiązania, to dalej zachłanność na prostej jest optymalna. Liczbę botów przy starcie z każdego
       punktu liczymy skokami binarnymi (nxt[j] = pierwszy punkt poza zasięgiem bota z punktu j).
       Czysty cykl długości L: ceil(L / (T + 1)) botów.
    Złożoność: O(N log^2 N).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

const int LOG = 19; // 2^19 > 2 * 200 000

int n, m;
vector<int> A;              // A[v] = lokacja, do której bot przechodzi z v (od 0)
vector<int> porzadek;       // węzły drzew w kolejności od liści (Kahn)
vector<vector<int>> cykle;  // cykle w kolejności ruchu bota
vector<int> wej, P, up;     // bufory używane w policz()
vector<long long> pos;
vector<char> pokr;

// minimalna liczba botów dla czasu T; gdy boty != nullptr, zapisuje ich lokacje startowe
int policz(int T, vector<int>* boty){
    wej.assign(n, -1); // największy zapas kroków bota wchodzącego do v (-1: żaden nie dochodzi)
    int ile = 0;
    for(int v : porzadek){ // obs. 3
        int zapas;
        if(wej[v] >= 0) zapas = wej[v];
        else{
            zapas = T;
            ile++;
            if(boty) boty->pb(v);
        }
        wej[A[v]] = max(wej[A[v]], zapas - 1);
    }

    for(auto &cyk : cykle){ // obs. 4
        int L = cyk.size();
        pokr.assign(L, 0);
        int cur = -1;
        bool zrodlo = false;
        for(int t = 0; t < 2 * L; t++){ // dwa okrążenia
            int i = t % L;
            cur = max(cur - 1, wej[cyk[i]]);
            if(cur < -1) cur = -1;
            if(wej[cyk[i]] >= 0) zrodlo = true;
            if(cur >= 0) pokr[i] = 1;
        }
        P.clear();
        for(int i = 0; i < L; i++) if(!pokr[i]) P.pb(i);
        int k = P.size();
        if(k == 0) continue;
        if(!zrodlo){ // czysty cykl: boty co T + 1 pól
            for(int i = 0; i < L; i += T + 1){
                ile++;
                if(boty) boty->pb(cyk[i]);
            }
            continue;
        }

        int S = 2 * k + 1; // punkty podwojone (j i j + k to ten sam punkt), indeks 2k = "koniec"
        pos.resize(2 * k);
        for(int j = 0; j < 2 * k; j++) pos[j] = P[j % k] + (j >= k ? L : 0);
        up.assign((size_t)LOG * S, 2 * k); // up[t * S + j] = skok o 2^t botów z punktu j
        for(int j = 0, r = 0; j < 2 * k; j++){
            while(r < 2 * k && pos[r] <= pos[j] + T) r++;
            up[j] = r; // pierwszy punkt poza zasięgiem bota stojącego w punkcie j
        }
        for(int t = 1; t < LOG; t++)
            for(int j = 0; j < S; j++) up[t * S + j] = up[(t - 1) * S + up[(t - 1) * S + j]];

        int best = INT_MAX, bestJ = 0;
        for(int j = 0; j < k; j++){ // start z punktu j: ilu botów trzeba na punkty j..j+k-1
            int c = 1, x = j;
            for(int t = LOG - 1; t >= 0; t--)
                if(up[t * S + x] < j + k){
                    x = up[t * S + x];
                    c += 1 << t;
                }
            if(c < best){
                best = c;
                bestJ = j;
            }
        }
        ile += best;
        if(boty) for(int j = bestJ; j < bestJ + k; j = up[j]) boty->pb(cyk[P[j % k]]);
    }
    return ile;
}

void solve(){
    cin >> n;
    A.resize(n);
    for(auto &x : A){ cin >> x; x--; }
    cin >> m;

    // porządek Kahna - zostają węzły cykli
    vector<int> indeg(n, 0);
    for(int v = 0; v < n; v++) indeg[A[v]]++;
    for(int v = 0; v < n; v++) if(indeg[v] == 0) porzadek.pb(v);
    for(int i = 0; i < (int)porzadek.size(); i++){
        int p = A[porzadek[i]];
        if(--indeg[p] == 0) porzadek.pb(p);
    }
    vector<char> odw(n, 0);
    for(int v = 0; v < n; v++){
        if(indeg[v] == 0 || odw[v]) continue;
        vector<int> cyk;
        for(int x = v; !odw[x]; x = A[x]){
            odw[x] = 1;
            cyk.pb(x);
        }
        cykle.pb(cyk);
    }

    if(policz(n, nullptr) > m){ // obs. 2
        cout << "NIE" << endl;
        return;
    }
    int lo = 0, hi = n;
    while(lo < hi){
        int mid = (lo + hi) / 2;
        if(policz(mid, nullptr) <= m) hi = mid;
        else lo = mid + 1;
    }
    vector<int> boty;
    policz(lo, &boty);

    string out = to_string(lo) + "\n" + to_string(boty.size()) + "\n";
    for(int i = 0; i < (int)boty.size(); i++) out += to_string(boty[i] + 1) + (i + 1 < (int)boty.size() ? " " : "\n");
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
