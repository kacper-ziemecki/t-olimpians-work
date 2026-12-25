// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szablon i jego odwrotnosc sa rownowazne, wiec szablon to prefiks T dlugosci k.
// 2. T pasuje od pozycji i, gdy z[i] >= k (funkcja Z). Odwrocone T konczy sie w e, gdy y[e] >= k, gdzie y[e] to
//    najdluzszy wspolny prefiks slowa i slowa czytanego wstecz od e (funkcja Z dla s#odwrotnosc(s)).
// 3. Dla ustalonego k pokrywamy zachlannie: z pierwszego niepokrytego c wybieramy przylozenie siegajace najdalej,
//    czyli najwieksze i <= c albo najwieksze e <= c+k-1. Dwa kolejne kroki daja postep ponad k, razem O(n log n) krokow.
// 4. Gdy k rosnie, pozycje tylko znikaja, wiec "najwieksza aktywna pozycja <= x" to find w zbiorach rozlacznych.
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

vector<int> zfun(const string &s){
    int n=s.size();
    vector<int> z(n);
    z[0]=n;
    for(int i=1,l=0,r=0;i<n;i++){
        if(i<r) z[i]=min(r-i,z[i-l]);
        while(i+z[i]<n && s[z[i]]==s[i+z[i]]) z[i]++;
        if(i+z[i]>r) l=i,r=i+z[i];
    }
    return z;
}

// zbior aktywnych pozycji z kasowaniem (numery przesuniete o 1, 0 = brak)
struct act{
    vector<int> f,head,nxt;
    act(const vector<int> &v){
        int n=v.size();
        f.resize(n+1);
        iota(f.begin(),f.end(),0);
        head.assign(n+1,-1);
        nxt.resize(n);
        for(int i=0;i<n;i++) nxt[i]=head[v[i]],head[v[i]]=i;
    }
    void kill(int k){                        // usun pozycje o wartosci k
        for(int i=head[k];i>=0;i=nxt[i]) f[i+1]=i;
    }
    int find(int x){
        while(f[x]!=x){
            f[x]=f[f[x]];
            x=f[x];
        }
        return x;
    }
};

void solve(){
    string s;
    cin >> s;
    int n=s.size();
    vector<int> z=zfun(s),y(n);
    {
        vector<int> q=zfun(s+'#'+string(s.rbegin(),s.rend()));
        for(int e=0;e<n;e++) y[e]=q[2*n-e];
    }
    act a(z),b(y);
    bool first=true;
    for(int k=1;k<=n;k++){
        a.kill(k-1);
        b.kill(k-1);
        int c=0;
        while(c<n){
            int r=c,i=a.find(c+1),e=b.find(min(c+k,n));
            if(i) r=max(r,i-1+k);
            r=max(r,e);
            if(r==c) break;
            c=r;
        }
        if(c<n) continue;
        if(!first) cout << ' ';
        first=false;
        cout << k;
    }
    cout << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
