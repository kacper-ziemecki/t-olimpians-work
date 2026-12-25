// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech x bedzie ostatnim kawalkiem. Zaczyna sie go rabac, gdy wolny jest drwal z mniejsza suma T reszty kawalkow,
//    wiec koniec to T+x, gdzie T <= (A-x)/2.
// 2. Kazdy podzial reszty na dwie czesci o najmniejszej roznicy da sie uzyskac odpowiednia kolejnoscia stosu.
// 3. Zamiana x z najwiekszym kawalkiem nigdy nie pogarsza wyniku, wiec ostatni jest najwiekszy kawalek M.
// 4. Zostaje plecak: najwieksza suma podzbioru reszty nieprzekraczajaca (A-M)/2. Suma to 5 mln, wiec po sklejeniu
//    powtorzen (3 sztuki v -> 1 sztuka v i 1 sztuka 2v) zostaje O(sqrt(A)) kawalkow - plecak na bitsecie.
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

bitset<2500001>can;

void solve(){
    int n=rd(),A=0,mx=0;
    vector<int>a(n);
    for(int &x:a){
        x=rd();
        A+=x;
        mx=max(mx,x);
    }
    vector<int>cnt(A+1);
    for(int x:a) cnt[x]++;
    cnt[mx]--; // najwiekszy kawalek idzie na koniec
    int half=(A-mx)/2;
    can[0]=1;
    for(int v=1;v<=half;v++){
        if(cnt[v]>2){ // sklejamy pary powtorzen
            int k=(cnt[v]-1)/2;
            cnt[v]-=2*k;
            cnt[2*v]+=k;
        }
        while(cnt[v]--) can|=can<<v;
    }
    while(!can[half]) half--;
    cout<<half+mx<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
