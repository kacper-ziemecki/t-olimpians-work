// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Permutacje "dodaj 2^i modulo m" sa przemienne, a dowolne przesuniecie o c (0 <= c < m) to zlozenie tych dla bitow liczby c.
// 2. Kazdemu miastu v dajemy liczbe f(v) taka, ze dla drogi (u, v): f(u) + f(v) = y - x (mod m). W drzewie wystarczy przejsc od korzenia z f = 0.
// 3. Kolorujemy drzewo na dwie warstwy (parzysta i nieparzysta glebokosc). Komunikat A_i: "dodaj 2^i" w miastach parzystych z bitem i w f oraz we wszystkich nieparzystych. Komunikat B_i symetrycznie.
// 4. Droga (u parzyste, v nieparzyste) dostaje A_i dokladnie dla bitow f(u) i B_i dla bitow f(v), czyli przesuniecie o f(u) + f(v). Komunikatow jest 2 * ceil(log2 m) <= 10.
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
    int n = rd(), m = rd();
    vector<vector<array<int,3>>> adj(n + 1);
    for(int i = 0; i < n - 1; i++){
        int a = rd(), b = rd(), x = rd(), y = rd();
        adj[a].pb({b, x, y});
        adj[b].pb({a, x, y});
    }
    if(n == 1){ cout << 0 << endl; return; }
    vector<int> f(n + 1, -1), dep(n + 1, 0), q = {1};
    f[1] = 0;
    for(int i = 0; i < (int)q.size(); i++){
        int u = q[i];
        for(auto& e : adj[u]){
            int v = e[0];
            if(f[v] >= 0) continue;
            f[v] = (((e[2] - e[1] - f[u]) % m) + 2 * m) % m;
            dep[v] = dep[u] ^ 1;
            q.pb(v);
        }
    }
    int B = 0;
    while((1 << B) < m) B++;
    vector<string> msg;
    for(int half = 0; half < 2; half++)
        for(int i = 0; i < B; i++){
            string s;
            for(int v = 1; v <= m; v++) s += to_string((v - 1 + (1 << i)) % m + 1) + ' ';
            vector<int> V;
            for(int v = 1; v <= n; v++)
                if(dep[v] != half || (f[v] >> i & 1)) V.pb(v);
            s += to_string(V.size());
            for(int v : V) s += ' ' + to_string(v);
            msg.pb(s);
        }
    cout << msg.size() << endl;
    for(auto& s : msg) cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
