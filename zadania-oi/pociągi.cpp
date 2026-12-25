// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pociag zamieniamy na hasz: suma kolor*losowa liczba wagonu. Zamiana wagonow zmienia go w O(1).
// 2. Pociagi o tym samym haszu tworza grupe. Po zamianie najwyzej 2 pociagi zmieniaja grupe.
// 3. Wynik pociagu to najwiekszy rozmiar grupy w czasie, gdy do niej nalezal. Dla grupy trzymamy stos
//    (czas, rozmiar) o malejacych rozmiarach: nowy rozmiar usuwa starsze, ktore nie sa wieksze.
// 4. Maksimum od chwili dolaczenia to pierwszy wpis stosu nie starszy niz ta chwila (wyszukiwanie binarne).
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

typedef unsigned long long ull;
int n,l,m,T,best[1005],gr[1005],from[1005];
char a[1005][105];
ull h[1005],r[105];
unordered_map<ull,int> num;                // numer grupy dla hasza
vector<vector<pair<int,int>>> st;          // dla grupy: (czas, rozmiar)
vector<int> cnt;

void change(int g,int x){
    cnt[g]+=x;
    while(!st[g].empty() && st[g].back().second<=cnt[g]) st[g].pop_back();
    st[g].pb({++T,cnt[g]});
}
void join(int p){
    auto it=num.emplace(h[p],cnt.size());
    if(it.second) cnt.pb(0), st.pb({});
    gr[p]=it.first->second;
    change(gr[p],1);
    from[p]=T;
}
void leave(int p){
    auto &s=st[gr[p]];
    best[p]=max(best[p],lower_bound(s.begin(),s.end(),make_pair(from[p],0))->second);
    change(gr[p],-1);
}

void solve(){
    cin >> n >> l >> m;
    mt19937_64 rng(712367);
    for(int j=1;j<=l;j++) r[j]=rng();
    for(int i=1;i<=n;i++){
        cin >> (a[i]+1);
        for(int j=1;j<=l;j++) h[i]+=a[i][j]*r[j];
        join(i);
    }
    while(m--){
        int p,u,q,v;
        cin >> p >> u >> q >> v;
        if(a[p][u]==a[q][v]) continue;
        leave(p);
        if(p!=q) leave(q);
        ull d=a[q][v]-a[p][u];             // roznica kolorow (modulo 2^64)
        h[p]+=d*r[u];
        h[q]-=d*r[v];
        swap(a[p][u],a[q][v]);
        join(p);
        if(p!=q) join(q);
    }
    for(int i=1;i<=n;i++) leave(i), cout << best[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
