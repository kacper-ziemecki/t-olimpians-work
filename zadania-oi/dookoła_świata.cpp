// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Rozwijamy okrag na dwa okrazenia. Lot konczacy sie w i najlepiej zaczac jak najwczesniej: prev[i] to najwczesniejsze
//    lotnisko w odleglosci <=d (dwa wskazniki).
// 2. Dla i z drugiego okrazenia pamietamy liczbe lotow i lotnisko z pierwszego okrazenia, do ktorego cofaja
//    kolejne skoki prev.
// 3. Gdy pierwszy raz i - poczatek >= n, mamy pelne okrazenie i jego liczba lotow jest najmniejsza.
// 4. NIE, gdy jakis odcinek jest dluzszy niz d.
// 5. Pamiec 24 MB: i siega najwyzej n wstecz, wiec wystarcza tablice dlugosci n (drugie okrazenie nadpisuje pierwsze).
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

const int N=1000005;
int pos[N],cnt[N],beg[N];

void solve(){
    int n=rd(),s=rd(),sum=0,big=0;
    for(int i=0;i<n;i++){
        int l=rd();
        pos[i]=sum;
        sum+=l;
        big=max(big,l);
    }
    while(s--){
        int d=rd(),res=0;
        if(d<big){ cout<<"NIE\n"; continue; }
        for(int i=0;i<n;i++) cnt[i]=0, beg[i]=i;
        // lotnisko i z drugiego okrazenia ma numer n+i; j - numer z pierwszego lub drugiego okrazenia
        for(int i=0,j=0;!res;i++){
            int from=pos[i]+sum-d;
            while((j<n ? pos[j] : pos[j-n]+sum)<from) j++;
            int k=j<n ? j : j-n;
            cnt[i]=cnt[k]+1, beg[i]=beg[k];
            if(beg[i]<=i) res=cnt[i];
        }
        cout<<res<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
