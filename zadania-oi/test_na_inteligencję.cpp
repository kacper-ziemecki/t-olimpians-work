// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Podciag dopasowujemy zachlannie: kazda liczbe do jej najblizszego wystapienia za poprzednio uzyta pozycja.
// 2. Dla kazdej wartosci trzymamy posortowana liste jej pozycji w ciagu poczatkowym.
// 3. Najblizsze wystapienie znajdujemy wyszukiwaniem binarnym. Razem O((m + suma m_i) log m).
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

const int N=1000005;
int a[N],st[N],pos[N];

void solve(){
    int m=rd();
    for(int i=0;i<m;i++) a[i]=rd(), st[a[i]]++;
    for(int v=1;v<N;v++) st[v]+=st[v-1];
    for(int i=m-1;i>=0;i--) pos[--st[a[i]]]=i;      // pozycje wartosci v: pos[st[v]..st[v+1])
    int n=rd();
    while(n--){
        int k=rd(),cur=-1;
        bool ok=true;
        while(k--){
            int v=rd();
            if(!ok) continue;
            int *e=pos+st[v+1],*p=upper_bound(pos+st[v],e,cur);
            if(p==e) ok=false;
            else cur=*p;
        }
        cout<<(ok?"TAK\n":"NIE\n");
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
