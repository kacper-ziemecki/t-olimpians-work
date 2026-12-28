// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli metro ma byc najwyzej r drog od kazdego skrzyzowania, to musi zawierac wszystko, co
//    zostaje z drzewa po r-krotnym usunieciu lisci. To, co zostalo, samo jest dobrym metrem.
// 2. Najmniejsza liczba stacji krancowych dla danego r to liczba lisci tego, co zostalo. Maleje
//    ona z r, wiec usuwamy warstwy lisci, dopoki jest ich wiecej niz k.
// 3. Gdy zostanie jeden wierzcholek, potrzebujemy dwoch stacji: jego i dowolnego sasiada.
// 4. Zamiast list sasiadow wystarczy stopien i XOR numerow sasiadow: dla liscia XOR jest jego
//    jedynym sasiadem.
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
    int n=rd(),k=rd(),r=0;
    vector<int> deg(n+1),x(n+1),any(n+1),cur,nxt;
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        deg[a]++; deg[b]++;
        x[a]^=b; x[b]^=a;
        any[a]=b; any[b]=a;
    }
    for(int i=1;i<=n;i++) if(deg[i]==1) cur.pb(i);
    while((int)cur.size()>k){
        nxt.clear();
        for(int v:cur){
            int p=x[v];
            x[p]^=v;
            if(--deg[p]==1) nxt.pb(p);
        }
        swap(cur,nxt);
        r++;
    }
    if(cur.size()==1) cur.pb(any[cur[0]]);
    cout<<r<<' '<<cur.size()<<endl;
    for(size_t i=0;i<cur.size();i++) cout<<cur[i]<<(i+1<cur.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
