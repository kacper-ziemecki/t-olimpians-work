// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli jakas firma ma wiecej niz polowe paczek, to na kazdym bicie numeru wygrywa wartosc bitu tej firmy.
// 2. Kandydata budujemy wiec bit po bicie: suma prefiksowa mowi, ile numerow w przedziale ma dany bit rowny 1.
// 3. Kandydata sprawdzamy, liczac jego wystapienia w przedziale wyszukiwaniem binarnym w liscie pozycji.
// 4. Bity rozpatrujemy po kolei, wiec wystarcza jedna tablica sum. Razem O((n+m) log n).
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
    int n=rd(),m=rd();
    vector<int> p(n+1),s(n+1),a(m),b(m),c(m),beg(n+2),pos(n);
    for(int i=1;i<=n;i++) p[i]=rd(), beg[p[i]+1]++;
    for(int i=0;i<m;i++) a[i]=rd(), b[i]=rd();
    for(int j=0;j<19;j++){
        for(int i=1;i<=n;i++) s[i]=s[i-1]+(p[i]>>j&1);
        for(int i=0;i<m;i++) if(2*(s[b[i]]-s[a[i]-1])>b[i]-a[i]+1) c[i]|=1<<j;
    }
    // pozycje firmy x zajmuja pos[beg[x]..beg[x+1])
    for(int i=1;i<=n+1;i++) beg[i]+=beg[i-1];
    vector<int> nxt_=beg;
    for(int i=1;i<=n;i++) pos[nxt_[p[i]]++]=i;
    for(int i=0;i<m;i++){
        int x=c[i],cnt=0;
        if(x>=1 && x<=n){
            auto l=pos.begin()+beg[x],r=pos.begin()+beg[x+1];
            cnt=upper_bound(l,r,b[i])-lower_bound(l,r,a[i]);
        }
        cout<<(2*cnt>b[i]-a[i]+1 ? x : 0)<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
