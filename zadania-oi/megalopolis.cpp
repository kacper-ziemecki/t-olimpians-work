// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda droga laczy ojca a z synem b, gdzie a<b (droga do 1 prowadzi przez coraz mniejsze numery).
// 2. Wynik dla v to glebokosc v minus liczba autostrad na drodze do 1.
// 3. Zamiana drogi a-b na autostrade zmniejsza wynik o 1 w calym poddrzewie b. W numeracji preorder
//    poddrzewo to przedzial, wiec wystarczy drzewo Fenwicka: dodaj na przedziale, odczytaj punkt.
// 4. Numeracje preorder liczymy bez rekurencji, bo ojciec ma zawsze mniejszy numer.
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

int n,m,p[250005],sz[250005],in[250005],nxt[250005],dep[250005],t[250005];
void add(int i,int x){ for(;i<=n;i+=i&-i) t[i]+=x; }
int get(int i){ int s=0; for(;i;i-=i&-i) s+=t[i]; return s; }

void solve(){
    cin >> n;
    for(int i=1,a,b;i<n;i++){ cin >> a >> b; p[b]=a; }
    for(int i=n;i>=1;i--) sz[i]++, sz[p[i]]+=sz[i];
    in[1]=1; nxt[1]=2;
    for(int i=2;i<=n;i++){
        in[i]=nxt[p[i]];                 // pierwszy wolny numer w poddrzewie ojca
        nxt[p[i]]+=sz[i];
        nxt[i]=in[i]+1;
        dep[i]=dep[p[i]]+1;
    }
    cin >> m;
    for(int i=0;i<n+m-1;i++){
        char c; int a,b;
        cin >> c >> a;
        if(c=='W') cout << dep[a]-get(in[a]) << endl;
        else{
            cin >> b;
            add(in[b],1);
            add(in[b]+sz[b],-1);
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
