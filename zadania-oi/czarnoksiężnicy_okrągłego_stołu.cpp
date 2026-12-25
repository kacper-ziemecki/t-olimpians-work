// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczymy skierowane cykle Hamiltona, w ktorych sasiedzi roznia sie o co najwyzej 3. Krawedz a->b znaczy "b po prawej od a".
// 2. Dodajemy czarnoksieznikow od najnizszego. Dotychczasowi tworza kilka sciezek, a konce kazdej sciezki musza byc
//    wsrod p ostatnio dodanych osob (dalszych nie da sie juz z nikim polaczyc).
// 3. Stan: ktory z 3 ostatnich jest poczatkiem, a ktory koncem tej samej sciezki. Takich stanow jest najwyzej 34.
// 4. Nowa osoba dolacza za koncem jednej sciezki i/lub przed poczatkiem innej. Przejscia liczymy raz, dla kazdego
//    pamietamy maske uzytych krawedzi. Osoba n musi zamknac jedyna sciezke w cykl.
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

const int MOD=1e9+7;
typedef array<int,3> St;         // St[s]=e: sciezka od osoby i-1-s do i-1-e (-1 - brak)
struct Tr{ int from,to,mask; };  // bity 0-2: krawedz (i-1-d)->i, bity 3-5: krawedz i->(i-1-d)

unsigned char forb[1000005];  // zakazane krawedzie miedzy i a trzema poprzednimi
vector<St> st;
vector<Tr> tr;

int id(const St& s){
    for(int i=0;i<(int)st.size();i++) if(st[i]==s) return i;
    st.pb(s);
    return st.size()-1;
}
void build(int p){
    id({-1,-1,-1});
    for(int i=0;i<(int)st.size();i++){
        St s=st[i];
        // u - sciezka, za ktora stajemy, v - sciezka, przed ktora stajemy (numer poczatku, -1 - zadna)
        for(int u=-1;u<3;u++) for(int v=-1;v<3;v++){
            if((u>=0 && s[u]<0) || (v>=0 && s[v]<0) || (u>=0 && u==v)) continue;
            int mask=(u>=0 ? 1<<s[u] : 0)|(v>=0 ? 8<<v : 0);
            int t[4]={-1,-1,-1,-1};  // nowy stan, pole 0 to osoba i
            for(int k=0;k<3;k++) if(k!=u && k!=v && s[k]>=0) t[k+1]=s[k]+1;
            t[u+1]=v>=0 ? s[v]+1 : 0;
            bool bad=max({t[0],t[1],t[2],t[3]})>=p;  // najstarszy wypada, a nie jest gotowy
            for(int k=p;k<4;k++) bad|=t[k]>=0;
            if(bad) continue;
            int to=id({t[0],t[1],t[2]});
            tr.pb({i,to,mask});
        }
    }
}

void solve(){
    int n=rd(),k=rd(),p=rd();
    while(k--){
        int a=rd(),b=rd();
        if(abs(a-b)>3) continue;
        if(a<b) forb[b]|=1<<(b-a-1);
        else forb[a]|=8<<(a-b-1);
    }
    if(n==1){
        cout<<1<<'\n';
        return;
    }
    build(p);  // dla malych p stanow jest kilka, wiec jest szybciej
    vector<int> dp(st.size()),nx;
    dp[0]=1;
    for(int i=1;i<n;i++){
        nx.assign(st.size(),0);
        for(auto& t:tr) if(!(t.mask&forb[i]) && dp[t.from]){
            int& x=nx[t.to];
            x+=dp[t.from];
            if(x>=MOD) x-=MOD;
        }
        dp.swap(nx);
    }
    int res=0;
    for(int i=0;i<(int)st.size();i++){
        int c=0,mask=0;
        for(int s=0;s<3;s++) if(st[i][s]>=0) c++, mask=(8<<s)|(1<<st[i][s]);
        if(c==1 && !(mask&forb[n])) res=(res+dp[i])%MOD;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
