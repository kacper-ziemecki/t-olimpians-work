// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pompa w polu p osusza pole q o wysokosci h, gdy z q da sie dojsc do p po polach o wysokosci <=h.
// 2. Dodajemy pola rosnaco po wysokosci i laczymy je z dodanymi sasiadami (find-union).
//    Dla kazdej skladowej pamietamy, czy stoi w niej pompa.
// 3. Po dodaniu wszystkich pol wysokosci h patrzymy na pola miasta tej wysokosci: jesli skladowa nie ma
//    pompy, to musimy ja postawic. Nizsze pola miasta maja juz pompe, wiec kazda pompa jest konieczna.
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

int n,m,x[1000005],p[1000005];
bool pump[1000005];
int f(int v){ while(p[v]!=v) v=p[v]=p[p[v]]; return v; }
void join(int a,int b){
    a=f(a); b=f(b);
    if(a!=b) p[a]=b, pump[b]|=pump[a];
}

void solve(){
    cin >> m >> n;
    vector<vector<int>> at(1001);              // pola wedlug wysokosci
    for(int i=0;i<n*m;i++){ cin >> x[i]; at[abs(x[i])].pb(i); p[i]=i; }
    int res=0;
    for(int h=1;h<=1000;h++){
        auto ok=[&](int u){ return abs(x[u])<=h; };
        for(int v:at[h]){
            if(v%n && ok(v-1)) join(v,v-1);
            if(v%n<n-1 && ok(v+1)) join(v,v+1);
            if(v>=n && ok(v-n)) join(v,v-n);
            if(v+n<n*m && ok(v+n)) join(v,v+n);
        }
        for(int v:at[h]) if(x[v]>0 && !pump[f(v)]) pump[f(v)]=1, res++;
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
