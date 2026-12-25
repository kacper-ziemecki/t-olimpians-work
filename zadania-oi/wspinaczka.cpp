// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Fotografow jest n, wiec odwiedza wszystkie polanki osiagalne z p. Wynik to suma ich wspolczynnikow.
// 2. Drogi maja dlugosc co najwyzej 8, wiec idac w gore wystarczy pamietac, ktore z polanek j..j+7 sa osiagalne - maska 8 bitow.
// 3. val[j][mask] = suma osiagalnych polanek o numerach >= j przy stanie mask. Jesli bit 0 jest zapalony,
//    to dodajemy f[j] i dokladamy polanki, do ktorych prowadza drogi z j. Potem przesuwamy maske o 1.
// 4. Liczymy od konca, trzymajac tylko ostatni wiersz. Wynik dla p to val[p][1]. Razem 256*n operacji.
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

typedef long long ll;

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
    rd(); // k nie jest potrzebne
    vector<int>f(n+1),adj(n+1);
    for(int i=1;i<=n;i++) f[i]=rd();
    while(m--){
        int a=rd(),b=rd();
        adj[a]|=1<<(b-a-1);
    }
    vector<ll>val(256),nw(256),ans(n+1);
    for(int j=n;j;j--){
        for(int s=0;s<256;s++) nw[s]=s&1?val[s>>1|adj[j]]+f[j]:val[s>>1];
        swap(val,nw);
        ans[j]=val[1];
    }
    for(int i=1;i<=n;i++) cout<<ans[i]<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
