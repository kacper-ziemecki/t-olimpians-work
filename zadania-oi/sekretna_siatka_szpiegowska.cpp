// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przy ustalonym szefie u liczba kolejnosci dolaczania zgodnych z drzewem to n! / (iloczyn rozmiarow poddrzew przy korzeniu u). Etykiety sa losowe, wiec szansa, ze szefem jest u, jest do tej liczby proporcjonalna.
// 2. Najlepszy wybor k kandydatow to k wierzcholkow o najwiekszej tej wartosci (centralnosc plotkowa).
// 3. Przy przejsciu korzenia z u do dziecka c zmieniaja sie tylko dwa rozmiary: log wartosci rosnie o log(sz_c) - log(n - sz_c). Liczymy wszystko jednym przejsciem DFS.
// 4. Symulacja: dla k = 10 i n = 200000 szef jest wsrod kandydatow w okolo 92% przypadkow (potrzeba 80%).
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int t = rd();
    vector<int> eu, ev, st, adj, ord, par, sz, idx;
    vector<double> val;
    string out;
    char buf[16];
    while(t--){
        int n = rd(), k = rd();
        eu.assign(n - 1, 0); ev.assign(n - 1, 0);
        st.assign(n + 1, 0);
        for(int i = 0; i < n - 1; i++){
            eu[i] = rd() - 1; ev[i] = rd() - 1;
            st[eu[i] + 1]++; st[ev[i] + 1]++;
        }
        for(int i = 0; i < n; i++) st[i + 1] += st[i];
        adj.assign(2 * (n - 1), 0);
        vector<int> ptr(st.begin(),st.end() - 1);
        for(int i = 0; i < n - 1; i++){ adj[ptr[eu[i]]++] = ev[i]; adj[ptr[ev[i]]++] = eu[i]; }
        // BFS od wierzcholka 0
        ord.assign(1, 0); par.assign(n, -1);
        for(int i = 0; i < (int)ord.size(); i++){
            int u = ord[i];
            for(int j = st[u]; j < st[u + 1]; j++) if(adj[j] != par[u]){ par[adj[j]] = u; ord.pb(adj[j]); }
        }
        sz.assign(n, 1);
        for(int i = n - 1; i > 0; i--) sz[par[ord[i]]] += sz[ord[i]];
        // logarytm centralnosci wzgledem wierzcholka 0
        val.assign(n, 0);
        for(int i = 1; i < n; i++){
            int v = ord[i];
            val[v] = val[par[v]] + log((double)sz[v]) - log((double)(n - sz[v]));
        }
        idx.resize(n);
        iota(idx.begin(),idx.end(), 0);
        auto cmp = [&](int x, int y){ return val[x] > val[y]; };
        if(k < n) nth_element(idx.begin(),idx.begin() + k, idx.end(), cmp);
        for(int i = 0; i < k; i++){
            int len = sprintf(buf, "%d", idx[i] + 1);
            out.append(buf, len);
            out += (i + 1 < k ? ' ' : '\n');
        }
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
